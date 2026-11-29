import { CHAPTER_SEED, SUBJECT_ORDER, subjectOfChapter, topicId } from "@/lib/chapterSeed";
import { EXAMS, MAIN_EXAMS, chaptersForExam, currentExam } from "@/lib/examSchedule";
import { addDays, dateOfIso, formatDate, todayIST } from "@/lib/istTime";
import { percentOf, sortByDate } from "@/lib/scoreProjection";

const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hrs = (min) => `${(min / 60).toFixed(1)} h`;

const bar = (value, max, color) => {
  const w = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return `<div style="background:#eee;border-radius:4px;height:12px;width:100%"><div style="background:${color};height:12px;border-radius:4px;width:${w}%"></div></div>`;
};

async function all(entity, query, sort) {
  const page = await entity.filter(query, { sort, limit: 1000 });
  return page?.items || page || [];
}

// Everything in the report comes from the admin's own recorded data; nothing is estimated or invented.
export async function buildReport(svc, userId, kind, examId) {
  const today = todayIST();
  const exam = kind === "exam" ? EXAMS.find((x) => x.id === examId) : currentExam(today) || MAIN_EXAMS[MAIN_EXAMS.length - 1];
  if (!exam) throw new Error("Exam not found");
  const end = kind === "exam" ? exam.date : today;
  const start = addDays(end, kind === "exam" ? -13 : -6);
  const days = Array.from({ length: kind === "exam" ? 14 : 7 }, (_, i) => addDays(start, i));

  const mine = { created_by_id: userId };
  const [logs, sessions, scores, topics] = await Promise.all([
    all(svc.entities.StudyLog, mine, "-created_date"),
    all(svc.entities.StudySession, mine, "date"),
    all(svc.entities.ExamScore, mine, "taken_on"),
    all(svc.entities.TopicProgress, mine, "-created_date"),
  ]);

  const actualByDay = Object.fromEntries(days.map((d) => [d, 0]));
  const bySubject = {};
  logs.forEach((l) => {
    const d = dateOfIso(l.ended_at || l.created_date);
    if (d < start || d > end) return;
    const min = (l.duration_seconds || 0) / 60;
    actualByDay[d] += min;
    const subject = subjectOfChapter(l.chapter_key);
    bySubject[subject] = (bySubject[subject] || 0) + min;
  });
  const windowSessions = sessions.filter((s) => s.date >= start && s.date <= end && s.kind !== "buffer");
  const plannedByDay = Object.fromEntries(days.map((d) => [d, 0]));
  windowSessions.forEach((s) => (plannedByDay[s.date] += s.duration_min || 0));
  const planned = Object.values(plannedByDay).reduce((a, b) => a + b, 0);
  const actual = Object.values(actualByDay).reduce((a, b) => a + b, 0);
  const done = windowSessions.filter((s) => s.status === "done").length;
  const missed = windowSessions.filter((s) => s.status === "missed" || (s.status === "planned" && s.date < today)).length;
  const daysStudied = days.filter((d) => actualByDay[d] > 0).length;

  const doneMap = Object.fromEntries(topics.filter((t) => t.done).map((t) => [t.topic_key, true]));
  const chapters = exam.srtRange ? chaptersForExam(exam, CHAPTER_SEED) : CHAPTER_SEED;
  const subj = SUBJECT_ORDER.map((s) => {
    const cs = chapters.filter((c) => c.subject === s);
    const total = cs.reduce((n, c) => n + c.topics.length, 0);
    const d = cs.reduce((n, c) => n + c.topics.filter((_, i) => doneMap[topicId(c.key, i)]).length, 0);
    return { subject: s, done: d, total, pct: total ? Math.round((d / total) * 100) : 0 };
  }).filter((s) => s.total);

  const neet = sortByDate(scores.filter((s) => s.kind === "neet" && !s.skipped)).filter((s) => percentOf(s) !== null);
  const tips = [];
  if (planned === 0) tips.push("No sessions were planned in this period. Generate a schedule so planned vs actual can be tracked.");
  else if (actual / planned < 0.6) tips.push(`You logged ${Math.round((actual / planned) * 100)}% of planned time (${hrs(actual)} of ${hrs(planned)}). Shorten the daily plan or protect fixed slots rather than adding more.`);
  else if (actual >= planned) tips.push(`You met the plan (${hrs(actual)} of ${hrs(planned)}). If scores allow, add a revision block for weak chapters.`);
  if (daysStudied < Math.ceil(days.length * 0.6)) tips.push(`You studied on ${daysStudied} of ${days.length} days. Short daily sessions beat long irregular ones for retention.`);
  if (missed > 0) tips.push(`${missed} session(s) were missed. Reschedule them from the Schedule page instead of adding new work on top.`);
  const weakest = [...subj].sort((a, b) => a.pct - b.pct)[0];
  if (weakest && weakest.pct < 100) tips.push(`${weakest.subject} has the lowest checklist completion (${weakest.pct}%). Give it the next focused block.`);
  const timeTotal = Object.values(bySubject).reduce((a, b) => a + b, 0);
  subj.forEach((s) => {
    const share = timeTotal ? (bySubject[s.subject] || 0) / timeTotal : 0;
    if (timeTotal > 0 && share < 0.15 && s.pct < 100) tips.push(`${s.subject} received only ${Math.round(share * 100)}% of your logged time while topics remain.`);
  });
  if (neet.length >= 2) {
    const a = percentOf(neet[neet.length - 2]);
    const b = percentOf(neet[neet.length - 1]);
    tips.push(b < a ? `Your latest score fell by ${(a - b).toFixed(1)} percentage points. Review the questions you lost and tag them by chapter.` : `Your latest score rose by ${(b - a).toFixed(1)} percentage points. Keep the routines that worked this period.`);
  } else tips.push("Enter your test scores so the report can show a trend and tailor advice.");

  const maxDay = Math.max(1, ...days.map((d) => Math.max(plannedByDay[d], actualByDay[d])));
  const rows = days.map((d) => `<tr><td style="padding:3px 8px 3px 0;font-size:12px;white-space:nowrap">${esc(formatDate(d, { weekday: "short", year: undefined }))}</td><td style="width:60%;padding:3px 0">${bar(plannedByDay[d], maxDay, "#9db7ff")}${bar(actualByDay[d], maxDay, "#4caf50")}</td><td style="padding:3px 0 3px 8px;font-size:12px;white-space:nowrap">${Math.round(plannedByDay[d])}m plan / ${Math.round(actualByDay[d])}m actual</td></tr>`).join("");
  const subjectRows = subj.map((s) => `<tr><td style="font-size:12px;padding:3px 8px 3px 0">${esc(s.subject)}</td><td style="width:55%">${bar(s.done, s.total, "#c7c8cb")}</td><td style="font-size:12px;padding-left:8px">${s.done}/${s.total} (${s.pct}%) · ${hrs(bySubject[s.subject] || 0)} logged</td></tr>`).join("");
  const scoreRows = neet.slice(-8).map((s) => `<tr><td style="font-size:12px;padding:3px 8px 3px 0">${esc(s.label || s.exam_id || s.taken_on)}</td><td style="width:55%">${bar(percentOf(s), 100, "#8ab4f8")}</td><td style="font-size:12px;padding-left:8px">${s.score}/${s.max_score} (${percentOf(s).toFixed(1)}%)</td></tr>`).join("");

  const title = kind === "exam" ? `Exam report: ${exam.name} (${formatDate(exam.date)})` : `Weekly study report: ${formatDate(start)} to ${formatDate(end)}`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#222"><h2 style="margin:0 0 4px">${esc(title)}</h2><p style="color:#666;font-size:12px;margin:0 0 14px">NEET Pulse · dates in Asia/Kolkata · built only from your recorded timer logs, sessions and scores</p><p style="font-size:14px"><b>Planned:</b> ${hrs(planned)} &nbsp; <b>Actual (logged):</b> ${hrs(actual)} &nbsp; <b>Sessions done:</b> ${done} &nbsp; <b>Missed:</b> ${missed} &nbsp; <b>Days studied:</b> ${daysStudied}/${days.length}</p><h3>Planned (blue) vs actual (green) per day</h3><table style="width:100%;border-collapse:collapse">${rows}</table><h3>Subject progress and time (${esc(exam.name)} syllabus)</h3><table style="width:100%;border-collapse:collapse">${subjectRows}</table><h3>Score trend (NEET-pattern tests)</h3>${scoreRows ? `<table style="width:100%;border-collapse:collapse">${scoreRows}</table>` : "<p style='font-size:13px;color:#666'>No scores entered yet.</p>"}<h3>Suggestions</h3><ul style="font-size:14px;line-height:1.5">${tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
  const text = `${title}\nPlanned ${hrs(planned)}, actual ${hrs(actual)}, sessions done ${done}, missed ${missed}.\n\nSuggestions:\n- ${tips.join("\n- ")}`;
  return { subject: `NEET Pulse: ${title}`, html, text };
}
