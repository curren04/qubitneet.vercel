import { formatDate, todayIST } from "@/lib/istTime";
import { mergeCountdowns } from "@/lib/countdownDefaults";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

const MAX_MARKS = { neet: 720, jee_main: 300, iat: 240, nest: 180 };
const LABELS = { neet: "NEET", jee_main: "JEE Main", iat: "IAT", nest: "NEST" };
const DIFFICULTY = { jee_main: 0.88, iat: 0.92, nest: 0.88 };
const SUBJECTS = ["Physics", "Chemistry", "Botany", "Zoology"];

function daysBetween(from, to) {
  if (!to) return null;
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / 86400000) : null;
}

function duration(seconds = 0) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return hours ? `${hours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}m ${String(secs).padStart(2, "0")}s`;
}

function scoreProjection(scores, kind) {
  const entries = (scores || [])
    .filter((entry) => entry.kind === kind && !entry.skipped && Number(entry.max_score) > 0 && Number.isFinite(Number(entry.score)))
    .sort((a, b) => (a.taken_on || "").localeCompare(b.taken_on || ""))
    .slice(-6);
  if (entries.length < 2) return null;
  const values = entries.map((entry) => Number(entry.score) / Number(entry.max_score));
  const n = values.length;
  const mean = values.reduce((sum, value) => sum + value, 0) / n;
  const xMean = (n - 1) / 2;
  const numerator = values.reduce((sum, value, index) => sum + (index - xMean) * (value - mean), 0);
  const denominator = values.reduce((sum, _, index) => sum + (index - xMean) ** 2, 0) || 1;
  const projectedRate = Math.max(0, Math.min(1, mean + (numerator / denominator) * (n - 1 - xMean)));
  return Math.round(projectedRate * MAX_MARKS[kind]);
}

function progressRate(done, total) {
  return total ? Math.round((done / total) * 100) : 0;
}

function formatTime(value) {
  return value ? String(value).slice(0, 5) : "—";
}

function tableRows(items, emptyText, render) {
  return items.length ? items.map(render).join("") : `<tr><td colspan="5" class="empty-cell">${esc(emptyText)}</td></tr>`;
}

function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029")
    .replace(/<\/script/gi, "<\\/script");
}

export function buildOfflineFile(chapters = [], progress = {}, extra = {}) {
  const data = chapters.map((chapter) => ({
    key: String(chapter.key || ""),
    subject: String(chapter.subject || ""),
    title: String(chapter.title || ""),
    pdfNote: String(chapter.pdfNote || ""),
    topics: Array.isArray(chapter.topics) ? chapter.topics.map(String) : [],
  }));

  const snapshot = Object.fromEntries(
    Object.entries(progress || {}).filter(([, done]) => !!done),
  );
  const exams = Array.isArray(extra.exams) ? extra.exams : [];
  const sessions = Array.isArray(extra.sessions) ? extra.sessions : [];
  const logs = Array.isArray(extra.logs) ? extra.logs : [];
  const scores = Array.isArray(extra.scores) ? extra.scores : [];
  const countdowns = mergeCountdowns(extra.countdowns || []);
  const today = todayIST();

  const currentExam = exams
    .filter((exam) => exam.kind === "main" && exam.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0] || null;
  const pastExams = exams
    .filter((exam) => exam.kind === "main" && exam.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  const reportWeekStartDate = new Date(`${today}T00:00:00Z`);
  reportWeekStartDate.setUTCDate(reportWeekStartDate.getUTCDate() - 6);
  const reportStart = reportWeekStartDate.toISOString().slice(0, 10);
  const reportLogs = logs.filter((log) => { const day = String(log.ended_at || log.created_date || "").slice(0, 10); return day >= reportStart && day <= today; });
  const reportMinutes = Math.round(reportLogs.reduce((sum, log) => sum + (Number(log.duration_seconds) || 0), 0) / 60);
  const reportSessions = sessions.filter((session) => session.date >= reportStart && session.date <= today);
  const reportSessionsDone = reportSessions.filter((session) => session.status === "done").length;
  const lastExam = pastExams[0] || null;
  const lastExamScore = lastExam && scores.find((score) => score.exam_id === lastExam.id);
  const reportPayload = {
    weekly: { subject: "NEET Pulse weekly study summary", body: ["NEET Pulse — weekly study summary", `Period: ${reportStart} to ${today}`, `Study time logged: ${Math.floor(reportMinutes / 60)} h ${reportMinutes % 60} min`, `Sessions completed: ${reportSessionsDone} of ${reportSessions.length}`, "", "Prepared from the study data snapshot in this offline copy."].join("\n") },
    exam: lastExam ? { subject: `NEET Pulse: ${lastExam.name} report`, body: [`NEET Pulse — ${lastExam.name} report`, `Exam date: ${lastExam.date}`, lastExamScore ? `Score: ${lastExamScore.score ?? "not entered"}/${lastExamScore.max_score ?? "not entered"}${lastExamScore.skipped ? " (not taken)" : ""}` : "Score: not entered", `Study time logged this week: ${Math.floor(reportMinutes / 60)} h ${reportMinutes % 60} min`, "", "Prepared from the study data snapshot in this offline copy."].join("\\n") } : null,
  };

  const subjectStats = SUBJECTS.map((subject) => {
    const list = data.filter((chapter) => chapter.subject === subject);
    const total = list.reduce((sum, chapter) => sum + chapter.topics.length, 0);
    const done = list.reduce((sum, chapter) => sum + chapter.topics.filter((_, index) => snapshot[`${chapter.key}#${index}`]).length, 0);
    return { subject, total, done, percent: progressRate(done, total) };
  }).filter((item) => item.total > 0);

  const totalTopics = data.reduce((sum, chapter) => sum + chapter.topics.length, 0);
  const doneTopics = data.reduce((sum, chapter) => sum + chapter.topics.filter((_, index) => snapshot[`${chapter.key}#${index}`]).length, 0);
  const overallPercent = progressRate(doneTopics, totalTopics);

  const recentLogs = logs.slice(0, 5);
  const totalSeconds = logs.reduce((sum, item) => sum + (Number(item.duration_seconds) || 0), 0);
  const todaySeconds = logs
    .filter((item) => (item.ended_at || item.created_date || "").slice(0, 10) === today)
    .reduce((sum, item) => sum + (Number(item.duration_seconds) || 0), 0);

  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.parse(`${today}T00:00:00Z`) - (6 - index) * 86400000).toISOString().slice(0, 10);
    const actualMin = logs
      .filter((item) => (item.ended_at || item.created_date || "").slice(0, 10) === date)
      .reduce((sum, item) => sum + (Number(item.duration_seconds) || 0) / 60, 0);
    const plannedMin = sessions
      .filter((item) => item.date === date && item.kind !== "buffer")
      .reduce((sum, item) => sum + (Number(item.duration_min) || 0), 0);
    return { date, plannedMin, actualMin };
  });
  const maxDaily = Math.max(1, ...daily.flatMap((item) => [item.plannedMin, item.actualMin]));

  const chaptersBySubject = SUBJECTS.map((subject) => ({
    subject,
    chapters: data.filter((chapter) => chapter.subject === subject),
  })).filter((group) => group.chapters.length);

  const allChapterProgress = data.map((chapter) => { const done = chapter.topics.filter((_, i) => snapshot[`${chapter.key}#${i}`]).length; return { ...chapter, done, percent: progressRate(done, chapter.topics.length) }; });
  const syllabusContent = chaptersBySubject.map((group) => `<section class="card"><h2>${esc(group.subject)} <small>${group.chapters.reduce((n,c)=>n+c.topics.length,0)} topics</small></h2>${group.chapters.map((chapter) => { const done=chapter.topics.filter((_,i)=>snapshot[`${chapter.key}#${i}`]).length; return `<details class="offline-chapter"><summary>${esc(chapter.title)} <small>${done}/${chapter.topics.length}</small></summary><ul>${chapter.topics.map((topic,i)=>`<li class="${snapshot[`${chapter.key}#${i}`]?"is-done":""}">${esc(topic)}</li>`).join("")}</ul></details>`; }).join("")}</section>`).join("");
  const completionContent = allChapterProgress.map((chapter)=>`<div class="progress-row"><div><span>${esc(chapter.title)}</span><b>${chapter.percent}% · ${chapter.done}/${chapter.topics.length}</b></div><div class="mini-bar"><span style="width:${chapter.percent}%"></span></div></div>`).join("");
  const masteryContent = allChapterProgress.map((chapter)=>`<button class="mastery-row" type="button" data-open-chapter="${esc(chapter.key)}"><span>${esc(chapter.subject)} · ${esc(chapter.title)}</span><b>${chapter.done}/${chapter.topics.length}</b></button>`).join("");
  const dailyFocusContent = allChapterProgress.filter(ch=>ch.done<ch.topics.length).slice(0,8).map(ch=>`<button class="focus-row" type="button" data-open-chapter="${esc(ch.key)}"><span>${esc(ch.title)}</span><small>${esc(ch.subject)} · ${ch.done}/${ch.topics.length} complete</small></button>`).join("") || `<p class="muted">All exported topics are complete.</p>`;
  const roadmapContent = allChapterProgress.filter(ch=>ch.done<ch.topics.length).slice(0,12).map((ch,i)=>`<div class="roadmap-row"><b>${String(i+1).padStart(2,"0")}</b><span>${esc(ch.title)}<small>${esc(ch.subject)} · ${ch.topics.length-ch.done} topics left</small></span><button type="button" data-open-chapter="${esc(ch.key)}">Open</button></div>`).join("");
  const noteRows = tableRows(logs.filter(item=>item.note), "No notes were included in this offline snapshot.", (item)=>`<tr><td>${esc(formatDate((item.ended_at||item.created_date||"").slice(0,10)))}</td><td>${esc(item.chapter_title||item.chapter_key)}</td><td>${esc(item.note)}</td></tr>`);

  const chapterNav = data.map((chapter) =>
    `<button class="chapter-link" type="button" data-chapter="${esc(chapter.key)}"><span>${esc(chapter.title)}</span><small data-chapter-count="${esc(chapter.key)}"></small></button>`,
  ).join("");

  const subjectFolders = chaptersBySubject.map((group, subjectIndex) => {
    const folderChapters = group.chapters.map((chapter) => {
      const topicItems = chapter.topics.map((topic, index) => {
        const key = `${chapter.key}#${index}`;
        const done = !!snapshot[key];
        return `<label class="topic-row${done ? " is-done" : ""}">
          <input type="checkbox" data-topic="${esc(key)}" ${done ? "checked" : ""}>
          <span>${esc(topic)}</span>
        </label>`;
      }).join("");
      const done = chapter.topics.filter((_, index) => snapshot[`${chapter.key}#${index}`]).length;
      return `<article class="chapter-card" id="chapter-${esc(chapter.key)}" data-subject="${esc(group.subject)}">
        <button class="chapter-head" type="button" data-collapse="${esc(chapter.key)}" aria-expanded="false">
          <span class="chapter-check" data-chapter-check="${esc(chapter.key)}">${done === chapter.topics.length && chapter.topics.length ? "✓" : "○"}</span>
          <span class="chapter-title">${esc(chapter.title)}</span>
          <small data-chapter-progress="${esc(chapter.key)}">${done}/${chapter.topics.length}</small>
          <span class="chevron">⌄</span>
        </button>
        <div class="chapter-meta">${esc(group.subject)} · ${chapter.topics.length} subtopics</div>
        ${chapter.pdfNote ? `<div class="chapter-note">${esc(chapter.pdfNote)}</div>` : ""}
        <div class="progress-track"><span data-chapter-bar="${esc(chapter.key)}" style="width:${progressRate(done, chapter.topics.length)}%"></span></div>
        <div class="topic-list" data-topic-list="${esc(chapter.key)}" hidden>${topicItems}</div>
      </article>`;
    }).join("");
    const groupStats = subjectStats.find((item) => item.subject === group.subject) || { done: 0, total: 0, percent: 0 };
    return `<section class="subject-folder">
      <button class="subject-head" type="button" data-subject-toggle="${esc(group.subject)}" aria-expanded="true">
        <span class="folder-icon">▱</span><strong>${esc(group.subject)}</strong>
        <small>${groupStats.done}/${groupStats.total}</small><span class="chevron">⌄</span>
      </button>
      <div class="subject-content" data-subject-content="${esc(group.subject)}">${folderChapters}</div>
    </section>`;
  }).join("");

  const countdownCards = countdowns.map((item) => {
    const days = item.date ? daysBetween(today, item.date) : null;
    const count = days === null ? "Date pending" : days <= 0 ? "Today" : `${days} days to go`;
    const type = item.status === "official" ? "Official" : item.status === "tentative" ? "Tentative" : "Awaiting date";
    return `<article class="count-card">
      <div class="count-label">${esc(item.label)}</div>
      <div class="count-value">${count}</div>
      <div class="count-type ${item.status === "tentative" ? "tentative" : ""}">${type}</div>
    </article>`;
  }).join("");

  const examRows = tableRows(exams, "No exam schedule available.", (item) =>
    `<tr><td>${esc(item.name)}</td><td>${esc(formatDate(item.date))}</td><td>${esc(formatTime(item.start))}–${esc(formatTime(item.end))}</td><td>${esc(item.syllabus)}</td></tr>`,
  );

  const sessionRows = tableRows(
    sessions.slice().sort((a, b) => a.date.localeCompare(b.date) || (a.start_time || "").localeCompare(b.start_time || "")),
    "No planned study sessions.",
    (item) => `<tr><td>${esc(formatDate(item.date))}</td><td>${esc(formatTime(item.start_time))} · ${Number(item.duration_min) || 0} min</td><td>${esc(item.subject || "Buffer")}</td><td>${esc(item.title)}</td><td>${esc(item.status)}</td></tr>`,
  );

  const logRows = tableRows(logs, "No study sessions recorded.", (item) =>
    `<tr><td>${esc(formatDate((item.ended_at || item.created_date || "").slice(0, 10)))}</td><td>${esc(item.chapter_title || item.chapter_key)}</td><td>${duration(item.duration_seconds)}</td><td>${esc(item.note || "")}</td></tr>`,
  );

  const scoreRows = tableRows(
    scores.filter((item) => !item.skipped).slice().sort((a, b) => (b.taken_on || "").localeCompare(a.taken_on || "")),
    "No mock scores recorded.",
    (item) => `<tr><td>${esc(item.label || LABELS[item.kind] || item.kind)}</td><td>${esc(formatDate(item.taken_on))}</td><td>${Number(item.score) || 0}/${Number(item.max_score) || 0}</td></tr>`,
  );

  const historyRows = tableRows(pastExams, "No completed school tests yet.", (item) => {
    const result = scores.find((score) => score.exam_id === item.id && !score.skipped);
    return `<tr><td>${esc(item.name)}</td><td>${esc(formatDate(item.date))}</td><td>${result ? `${result.score}/${result.max_score}` : "—"}</td></tr>`;
  });

  const neetEstimate = scoreProjection(scores, "neet");
  const projections = ["neet", "jee_main", "iat", "nest"].map((kind) => {
    const own = scoreProjection(scores, kind);
    const adjusted = kind === "neet" || neetEstimate === null
      ? null
      : Math.round((neetEstimate / MAX_MARKS.neet) * MAX_MARKS[kind] * DIFFICULTY[kind]);
    const estimate = own ?? adjusted;
    return `<article class="projection-card"><span>${LABELS[kind]}</span><strong>${estimate === null ? "—" : estimate}</strong><small>/ ${MAX_MARKS[kind]} marks</small></article>`;
  }).join("");

  const dailyBars = daily.map((item) => {
    const plannedWidth = Math.round((item.plannedMin / maxDaily) * 100);
    const actualWidth = Math.round((item.actualMin / maxDaily) * 100);
    return `<div class="daily-row"><span>${esc(formatDate(item.date, { weekday: "short", year: undefined }))}</span>
      <div class="daily-bars"><i class="planned" style="width:${plannedWidth}%"></i><i class="actual" style="width:${actualWidth}%"></i></div>
      <small>${Math.round(item.actualMin)}m</small></div>`;
  }).join("");

  const chapterData = safeJson(data);
  const progressData = safeJson(snapshot);
  const initialExamName = currentExam?.name || "NEET Pulse";
  const currentExamDays = currentExam ? daysBetween(today, currentExam.date) : null;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#090909">
<title>NEET Pulse · Offline</title>
<style>
:root{color-scheme:dark;--bg:#090909;--surface:#111;--surface-2:#181818;--line:#303030;--text:#f2f2f2;--muted:#a0a0a0;--soft:#777;--green:#b9e986;--blue:#8ab4f8}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%;background:var(--bg);color:var(--text);font:13px/1.45 Inter,system-ui,Arial,sans-serif}
button,input{font:inherit}
button{color:inherit}
button:focus-visible,input:focus-visible{outline:2px solid var(--green);outline-offset:2px}
.shell{display:grid;grid-template-columns:252px minmax(420px,1fr) 310px;gap:0;height:100dvh;min-height:620px;overflow:hidden}
.sidebar,.center,.right{min-width:0;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#454545 transparent}
.sidebar{display:flex;flex-direction:column;gap:10px;border-right:1px solid var(--line);padding:15px 12px 18px}
.center{padding:15px 16px 30px}
.right{display:flex;flex-direction:column;gap:10px;border-left:1px solid var(--line);padding:15px 12px}
.brand{padding:0 5px 12px;border-bottom:1px solid var(--line)}
.brand-kicker{font-size:10px;font-weight:800;letter-spacing:.17em;color:var(--muted);text-transform:uppercase}
.brand-title{font-size:20px;font-weight:800;margin-top:4px;line-height:1.1}
.brand-date{font-size:11px;color:var(--muted);margin-top:5px}
.search-wrap{position:relative}
.search{width:100%;height:36px;border:1px solid #414141;border-radius:8px;background:#151515;color:var(--text);padding:0 10px 0 31px}
.search-icon{position:absolute;left:10px;top:9px;color:var(--muted)}
.section-label{padding:2px 4px 0;font-size:10px;font-weight:800;letter-spacing:.15em;color:var(--muted);text-transform:uppercase}
.chapter-links{display:grid;gap:5px}
.chapter-link{display:flex;align-items:center;gap:7px;min-height:34px;text-align:left;padding:6px 8px;border:1px solid var(--line);border-radius:7px;background:var(--surface);font-size:11px}
.chapter-link span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chapter-link small{color:var(--muted);white-space:nowrap}
.chapter-link.active{border-color:#777;background:#242424}
.dot{width:7px;height:7px;border-radius:50%;background:#8ab4f8;flex:none}
.side-nav{display:grid;gap:3px;border-top:1px solid var(--line);padding-top:8px;margin-top:2px}
.side-nav button,.settings-trigger{width:100%;min-height:37px;text-align:left;border:0;border-radius:6px;background:transparent;color:#bdbdbd;padding:7px 8px;font-size:12px}
.side-nav button:hover{background:#1d1d1d;color:#fff}
.side-bottom{margin-top:auto;display:grid;gap:7px;border-top:1px solid var(--line);padding-top:10px}
.settings-trigger{border:1px solid var(--line);background:#151515;text-align:center;color:#eee}
.online-only{opacity:.35!important;filter:grayscale(1);cursor:not-allowed!important}
.main-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}
.main-head small{font-size:10px;font-weight:800;letter-spacing:.16em;color:var(--muted)}
.offline-state{border:1px solid #3a3a3a;border-radius:20px;padding:4px 9px;font-size:10px;color:#aaa}
.view{display:none}
.view.active{display:block}
.exam-strip{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid var(--line);border-radius:9px;background:#121212;min-height:46px;padding:8px 11px;margin-bottom:8px}
.exam-name{font-size:14px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.days-pill{border:1px solid #393939;color:#ccc;border-radius:20px;padding:4px 9px;font-size:11px;white-space:nowrap}
.pending-list{display:grid;gap:5px;margin-bottom:9px}
.pending-score{display:flex;align-items:center;gap:8px;min-height:34px;padding:4px 8px;border:1px solid var(--line);border-radius:7px;background:#111}
.pending-score strong{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px}
.pending-score input{width:70px;height:28px;background:#090909;border:1px solid #444;border-radius:5px;color:#fff;padding:3px 6px;font-size:11px}
.pending-score button{height:27px;min-width:28px;border:1px solid #414141;border-radius:5px;background:#222;color:#aaa}
.countdowns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:11px}
.count-card{min-width:0;border:1px solid var(--line);border-radius:8px;background:#111;padding:8px}
.count-label{font-size:10px;color:#aaa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.count-value{font-size:13px;font-weight:800;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.count-type{font-size:9px;color:#888;margin-top:3px}
.count-type.tentative{color:#c7c8cb}
.summary-line{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:11px;margin:8px 2px}
.subject-folder{margin-bottom:9px}
.subject-head{display:flex;align-items:center;gap:8px;width:100%;min-height:38px;border:1px solid var(--line);border-radius:7px;background:#1a1a1a;padding:7px 10px;text-align:left}
.subject-head strong{flex:1;font-size:12px}
.subject-head small{color:var(--muted);font-size:11px}
.folder-icon{font-size:15px;color:#9ec0ff}
.subject-content{display:grid;gap:5px;padding-top:5px}
.chapter-card{border:1px solid var(--line);border-radius:7px;background:#111;overflow:hidden}
.chapter-head{display:flex;align-items:center;gap:8px;width:100%;min-height:36px;padding:7px 9px;border:0;background:#1b1b1b;text-align:left}
.chapter-check{color:#9ec0ff;width:16px;flex:none;font-size:12px}
.chapter-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:650}
.chapter-head small{color:#aaa;font-size:10px;white-space:nowrap}
.chevron{color:#888;margin-left:3px}
.chapter-meta,.chapter-note{padding:3px 10px 0;font-size:9px;color:#858585}
.chapter-note{font-style:italic}
.progress-track{height:2px;background:#282828;margin:6px 10px 3px}
.progress-track span{display:block;height:100%;background:#9db7ff}
.topic-list{padding:3px 7px 7px;display:grid;gap:3px}
.topic-list[hidden]{display:none}
.topic-row{display:flex;align-items:flex-start;gap:8px;border-radius:5px;padding:6px 7px;background:#181818;color:#e0e0e0;font-size:11px;line-height:1.35}
.topic-row input{margin:1px 0 0;accent-color:var(--green);flex:none}
.topic-row.is-done{color:#999}
.topic-row.is-done span{text-decoration:line-through}
.card{border:1px solid var(--line);border-radius:9px;background:#111;padding:11px}
.card h2,.card h3{font-size:12px;font-weight:800;margin:0 0 8px}
.card-label{font-size:10px;font-weight:800;letter-spacing:.14em;color:#999;margin-bottom:7px}
.big-number{font-size:27px;font-weight:850;line-height:1.1}
.muted{color:var(--muted)}
.mini-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-top:9px}
.mini-stat{padding:7px;border:1px solid var(--line);border-radius:6px;background:#191919}
.mini-stat strong{display:block;font-size:14px}
.mini-stat small{font-size:9px;color:#888;text-transform:uppercase;letter-spacing:.08em}
.subject-stat{margin-top:8px}
.subject-stat-head{display:flex;justify-content:space-between;gap:7px;font-size:10px}
.subject-stat-head b{color:#aaa}
.mini-bar{height:3px;margin-top:4px;border-radius:5px;background:#292929;overflow:hidden}
.mini-bar span{display:block;height:100%;background:var(--green)}
.chapter-stat{display:flex;align-items:center;justify-content:space-between;gap:7px;margin-top:7px;font-size:10px}
.chapter-stat span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chapter-stat b{white-space:nowrap;color:#aaa}
.study-clock-face{font-size:23px;font-weight:800;letter-spacing:.04em;color:#888;text-align:center;padding:8px 0}
.clock-actions{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.clock-actions button{min-height:30px;border:1px solid #333;border-radius:6px;background:#191919;color:#888;font-size:10px}
.recent-list{display:grid;gap:5px}
.recent-item{border:1px solid var(--line);border-radius:6px;background:#191919;padding:7px}
.recent-item strong{display:block;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.recent-item small{display:block;color:#999;font-size:10px;margin-top:2px}
.daily-chart{display:grid;gap:6px}
.daily-row{display:grid;grid-template-columns:36px minmax(0,1fr) 26px;align-items:center;gap:6px;font-size:9px;color:#aaa}
.daily-bars{display:grid;gap:2px}
.daily-bars i{display:block;height:4px;border-radius:4px}
.planned{background:#8ab4f8}.actual{background:#b9e986}
.legend{display:flex;gap:11px;font-size:9px;color:#999;margin-top:7px}
.legend i{display:inline-block;width:7px;height:7px;border-radius:2px;margin-right:4px}
.table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:8px;margin-bottom:10px}
table{width:100%;border-collapse:collapse;font-size:11px;min-width:500px}
th,td{text-align:left;vertical-align:top;padding:8px;border-bottom:1px solid var(--line)}
th{font-size:10px;text-transform:uppercase;letter-spacing:.07em;color:#999;background:#181818}
tr:last-child td{border-bottom:0}
.empty-cell{text-align:center;color:#888;padding:18px}
.projections{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:10px}
.projection-card{border:1px solid var(--line);border-radius:8px;background:#111;padding:9px;min-width:0}
.projection-card span{display:block;font-size:10px;color:#999}
.projection-card strong{display:inline-block;font-size:20px;margin-top:4px}
.projection-card small{display:block;color:#888;font-size:9px}
.view-title{font-size:16px;font-weight:800;margin:0 0 10px}
.disabled-note{font-size:10px;color:#777;margin-top:6px}
.print-button{min-height:34px;border:1px solid #444;border-radius:7px;background:#1b1b1b;color:#eee;padding:7px 10px;font-size:11px}
@media(max-width:1150px){.shell{grid-template-columns:220px minmax(0,1fr)}.right{grid-column:1/-1;border:0;border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));height:auto;overflow:visible}.right .wide{grid-column:1/-1}}
@media(max-width:760px){.shell{display:flex;flex-direction:column;height:auto;min-height:100dvh;overflow:visible}.sidebar{position:static;max-height:none;overflow:visible;border-right:0;border-bottom:1px solid var(--line)}.chapter-links{grid-template-columns:repeat(2,minmax(0,1fr));max-height:190px;overflow-y:auto}.center{overflow:visible;padding:12px}.right{display:grid;grid-template-columns:1fr 1fr;padding:12px;border-top:1px solid var(--line)}.countdowns{gap:4px}.count-card{padding:6px 5px}.count-label{font-size:9px}.count-value{font-size:11px}.projections{grid-template-columns:repeat(2,minmax(0,1fr))}}
.site-title{margin:0;font-size:28px;font-weight:850;letter-spacing:-.03em}.site-subtitle{font-size:13px;color:#b7d1ff;margin-top:2px}.main-head{padding:0 0 12px;border-bottom:1px solid #28251d;margin-bottom:12px}.sync-state{display:grid;justify-items:end;gap:4px}.sync-state small{font-size:10px;color:#b7d1ff}.sync-now{border:1px solid #78602d;border-radius:8px;background:#0b0a07;color:#f4d477;padding:8px 11px;font-weight:700}.home-section-title{display:flex;align-items:center;gap:8px;font-weight:800;letter-spacing:.14em;margin:12px 0 8px}.home-section-title span{width:3px;height:15px;background:linear-gradient(180deg,#fff4b8,#e8c45e,#8c6722)}.count-card,.exam-strip,.pending-score,.subject-head,.chapter-card,.card,.mini-stat,.projection-card{border-color:#373126}.count-card{background:linear-gradient(145deg,#12110d,#080808 65%);box-shadow:inset 0 1px rgba(255,244,199,.035)}.count-label{color:#d5c9a6}.count-type.tentative{color:#f0d78d}.exam-strip{background:#080808}.days-pill{border-color:#5d4a25;color:#f1d990}.pending-score{background:#080808}.subject-head,.chapter-head{background:linear-gradient(100deg,#17150f,#090909 68%)}.chapter-card{background:#080808}.card{background:linear-gradient(145deg,#10100e,#080808 72%)}.mini-stat{background:#090909}.site-footer{display:grid;gap:10px;border-top:1px solid #29251b;margin-top:22px;padding:15px 2px 8px;font-size:11px;color:#c6c9d0}.site-footer strong,.right-heading span,.card-label,.checklist-heading h2,.focus-title span{color:#efd77f}.footer-main,.footer-base{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}.footer-base{border-top:1px solid #29251b;padding-top:9px}.report-preview{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:10px;padding:12px;border:1px solid #302b20;border-radius:9px;background:#080808;color:#e4e7ef;font-family:inherit;font-size:12px;line-height:1.6}.site-footer strong{letter-spacing:.16em}.site-footer a{color:#dfe8ff;text-decoration:none}.site-footer small{color:#999}.right-heading{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:850;letter-spacing:.15em}.right-heading b{border:1px solid #5b4926;border-radius:12px;padding:3px 8px;color:#e9d283;font-size:9px;letter-spacing:.08em}.checklist-heading{display:flex;justify-content:space-between;align-items:end;gap:12px;border-bottom:1px solid #29251b;padding:4px 0 9px;margin:10px 0}.checklist-heading h2{font-size:14px;letter-spacing:.1em;margin:0}.checklist-heading p{margin:3px 0 0;color:#b7d1ff}.checklist-heading small{color:#b7d1ff;white-space:nowrap}.focus-title{display:flex;justify-content:space-between;gap:6px;margin-top:11px;font-size:11px;font-weight:800;letter-spacing:.1em}.focus-title small{font-weight:400;letter-spacing:0;color:#b7d1ff}.study-clock-face{color:#f5f3ed;text-align:left;font-size:25px;padding:5px 0}.focus-note{font-size:10px;color:#b7d1ff;margin-bottom:8px}.clock-actions{grid-template-columns:repeat(3,1fr)}.clock-actions button{color:#f1dfab;border-color:#514323;background:#0b0a07}.clock-date{font-size:11px;color:#b7d1ff;margin:2px 0 8px}.count-card:after{content:"";display:block;height:2px;margin-top:7px;border-radius:2px;background:linear-gradient(90deg,#fff4bf,#e5bf57,#76531a)}.chapter-link.active{border-color:#d0ad57;background:#13110b;color:#ffe6a1}.chapter-link,.side-nav button{border-color:#302b20}.side-nav button:hover{background:#15130e;color:#f5e5b0}.summary-line{color:#b7d1ff}.mini-bar span,.progress-track span{background:linear-gradient(90deg,#fff1ad,#e3bd54,#98702c)}.topic-row input{accent-color:#dfbd62}.chapter-link.active small,.subject-head small,.chapter-head small{color:#c8d9ff}..offline-chapter{border-bottom:1px solid #2c281f;padding:7px 2px}.offline-chapter summary{display:flex;justify-content:space-between;gap:8px;cursor:pointer;font-weight:650}.offline-chapter summary small{color:#c8d9ff}.offline-chapter ul{display:grid;gap:4px;padding-left:20px;color:#dce6fa}.offline-chapter li.is-done{color:#888;text-decoration:line-through}.progress-list,.completion-list,.mastery-list{display:grid;gap:6px}.progress-row{padding:7px 0;border-bottom:1px solid #29251b}.progress-row>div:first-child{display:flex;justify-content:space-between;gap:8px;font-size:11px}.progress-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.progress-row b{white-space:nowrap;color:#c8d9ff}.mastery-row,.focus-row{display:flex;width:100%;justify-content:space-between;gap:10px;text-align:left;padding:9px;border:1px solid #373126;border-radius:7px;background:#090909;color:#f3f3f3;margin:4px 0}.mastery-row span,.focus-row span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mastery-row b,.focus-row small{white-space:nowrap;color:#c8d9ff}.focus-row{display:grid}.roadmap-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #29251b}.roadmap-row>b{color:#efd77f}.roadmap-row>span{flex:1}.roadmap-row small{display:block;color:#aaa;font-size:10px}.roadmap-row button{border:1px solid #5b4926;border-radius:6px;background:#0b0a07;color:#f1dfab;padding:5px 9px}.view-title{color:#f4f4f2}@media print{
 @page{size:auto;margin:12mm}
 html,body{background:#fff!important;color:#111!important;height:auto!important;overflow:visible!important;font:10pt/1.35 Arial,sans-serif}
 .shell{display:block!important;height:auto!important;min-height:0!important;overflow:visible!important}
 .sidebar,.right,.main-head,.online-only,.print-button{display:none!important}
 .center{display:block!important;overflow:visible!important;padding:0!important}
 .view{display:block!important;break-after:page;page-break-after:always}
 .view:last-child{break-after:auto;page-break-after:auto}
 .card,.exam-strip,.count-card,.subject-head,.chapter-card,.chapter-head,.topic-row,.mini-stat,.recent-item,.projection-card{background:#fff!important;color:#111!important;border-color:#bbb!important}
 .card,.exam-strip,.count-card,.subject-head,.chapter-card,.chapter-head,.topic-row,.mini-stat,.recent-item,.projection-card{break-inside:avoid}
 .chapter-title,.topic-row span,.chapter-meta,.chapter-note,.muted,.count-label,.count-value,.count-type,.projection-card small,.projection-card span{color:#111!important}
 .topic-row.is-done span{text-decoration:line-through}
 .progress-track,.mini-bar{background:#ddd!important}
 .progress-track span,.mini-bar span{print-color-adjust:exact}
 .table-wrap{overflow:visible!important;border-color:#bbb!important}
 table{min-width:0!important;font-size:8.5pt}
 th,td{background:#fff!important;color:#111!important;border-color:#bbb!important}
 th{background:#eee!important}
 .topic-list[hidden]{display:block!important}
 .chapter-card{break-inside:avoid}
}
</style>
</head>
<body>
<div class="shell">
<aside class="sidebar">
  <div class="brand">
    <div class="brand-kicker">NEET revision tracker</div>
    <div class="brand-title">NEET Pulse</div>
    <div class="brand-date">${esc(formatDate(today))} · Offline copy</div>
  </div>
  <div class="search-wrap">
    <span class="search-icon">⌕</span>
    <input id="chapter-search" class="search" type="search" placeholder="Search chapters" autocomplete="off">
  </div>
  <div class="section-label">Chapter navigation</div>
  <nav class="chapter-links" id="chapter-links" aria-label="Chapter navigation">${chapterNav}</nav>
  <div class="section-label">Workspace</div><nav class="side-nav" aria-label="Workspace pages"><button type="button" data-view="schedule">▦ &nbsp; Schedule</button><button type="button" data-view="studylog">▤ &nbsp; Study Log</button><button type="button" data-view="insights">▥ &nbsp; Insights</button><button type="button" data-view="history">◴ &nbsp; Past tests</button></nav>
  <div class="section-label">Preparation tools</div><nav class="side-nav" aria-label="Preparation tools"><button type="button" data-view="syllabus">▱ &nbsp; Syllabus Overview</button><button type="button" data-view="daily-focus">◎ &nbsp; Daily Focus</button><button type="button" data-view="topic-mastery">☷ &nbsp; Topic Mastery</button><button type="button" data-view="chapter-completion">⌁ &nbsp; Chapter Completion</button><button type="button" data-view="roadmap">◇ &nbsp; Study Roadmap</button><button type="button" data-view="revision-planner">⇄ &nbsp; Revision Planner</button><button type="button" data-view="exam-countdown">◷ &nbsp; Exam Countdown</button></nav>
  <div class="section-label">Analysis & records</div><nav class="side-nav" aria-label="Analysis and records"><button type="button" data-view="performance">↗ &nbsp; Exam Performance</button><button type="button" data-view="exam-history">◴ &nbsp; Exam History</button><button type="button" data-view="notes">▤ &nbsp; Notes Archive</button></nav>
  <div class="section-label">Account</div><nav class="side-nav" aria-label="Account"><button type="button" data-view="account">♙ &nbsp; Account Settings</button><button type="button" data-view="preferences">☷ &nbsp; Study Preferences</button></nav>
  <div class="side-bottom">
    <button class="settings-trigger online-only" type="button" disabled title="The full settings are available in the main app, not this saved copy">⚙ &nbsp; Settings</button>
    <button class="print-button" type="button" id="print-page">Print / Save PDF</button>
    <div class="disabled-note">Calendar export and email drafts are available in the main app.</div>
  </div>
</aside>

<main class="center">
  <div class="main-head"><div><h1 class="site-title">NEET Pulse</h1><div class="site-subtitle">Your one-stop NEET prep tracker</div></div><div class="sync-state"><button class="sync-now" type="button" disabled>↻ &nbsp; Sync now</button><small>Offline copy · updated ${esc(formatDate(today))}</small></div></div>

  <section class="view active" id="view-home">
    <div class="home-section-title"><span></span>UPCOMING TESTS</div>
    <div class="countdowns" aria-label="Exam countdowns">${countdownCards}</div>
    <div class="exam-strip">
      <div class="exam-name">${esc(initialExamName)}</div>
      <span class="days-pill">${currentExamDays === null ? "No upcoming test" : currentExamDays <= 0 ? "Today" : `${currentExamDays} days to go`}</span>
    </div>

    <div class="pending-list">
      ${pastExams.slice(0, 3).map((exam) => {
        const saved = scores.find((score) => score.exam_id === exam.id && !score.skipped);
        return `<div class="pending-score">
          <strong>${esc(exam.name)}</strong>
          ${saved
            ? `<span class="muted">${Number(saved.score) || 0}/${Number(saved.max_score) || 0}</span>`
            : '<input class="online-only" disabled placeholder="Marks" aria-label="Online score entry unavailable"><button type="button" class="online-only" disabled title="Score syncing requires the online app">✓</button>'}
        </div>`;
      }).join("")}
    </div>

    <div class="checklist-heading"><div><h2>YOUR PREPARATION CHECKLIST</h2><p>Work through each subject folder. Your completed topics are saved on this device.</p></div><small>${data.length} chapters</small></div>
    <div class="summary-line">⌕ &nbsp; <span id="overall-summary">${doneTopics} of ${totalTopics} ticked</span></div>
    <div id="chapter-content">${subjectFolders}</div>
    <footer class="site-footer"><div class="footer-main"><div><strong>NEET PULSE</strong><div>Created by Sujay · A focused workspace for exam preparation.</div><a href="mailto:xcyberriderx@gmail.com">Contact the creator</a></div><div>Offline copy · progress is stored on this device.</div></div><div class="footer-base"><small>© 2026 NEET Pulse · Project ref. NEETPULSE-2027</small><span>Your progress. Your pace. Your data.</span></div></footer>
  </section>

  <section class="view" id="view-schedule">
    <h1 class="view-title">Schedule</h1>
    <div class="card"><h2>Exam timetable</h2><div class="table-wrap"><table><thead><tr><th>Exam</th><th>Date</th><th>Time</th><th>Coverage</th></tr></thead><tbody>${examRows}</tbody></table></div></div>
    <div class="card"><h2>Planned study sessions</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Time</th><th>Subject</th><th>Session</th><th>Status</th></tr></thead><tbody>${sessionRows}</tbody></table></div></div>
    <button type="button" class="print-button online-only" disabled title="Changing the schedule requires the online app">Edit schedule</button>
  </section>

  <section class="view" id="view-studylog">
    <h1 class="view-title">Study Log</h1>
    <div class="card"><div class="mini-stats">
      <div class="mini-stat"><strong>${duration(totalSeconds)}</strong><small>Total time</small></div>
      <div class="mini-stat"><strong>${duration(todaySeconds)}</strong><small>Today</small></div>
    </div></div>
    <div class="card"><h2>Recorded sessions</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Chapter</th><th>Duration</th><th>Note</th></tr></thead><tbody>${logRows}</tbody></table></div></div>
  </section>

  <section class="view" id="view-insights">
    <h1 class="view-title">Insights & charts</h1>
    <div class="card"><h2>Daily study progress</h2><div class="daily-chart">${dailyBars}</div><div class="legend"><span><i class="planned"></i>Planned</span><span><i class="actual"></i>Actual</span></div></div>
    <div class="card"><h2>Subject progress</h2>
      ${subjectStats.map((item) => `<div class="subject-stat"><div class="subject-stat-head"><span>${esc(item.subject)}</span><b>${item.done}/${item.total} · ${item.percent}%</b></div><div class="mini-bar"><span style="width:${item.percent}%"></span></div></div>`).join("")}
    </div>
    <div class="card"><h2>Projected marks</h2><div class="projections">${projections}</div><div class="disabled-note">Estimates update from saved mock scores in the online app.</div></div>
  </section>

  <section class="view" id="view-history">
    <h1 class="view-title">Past tests</h1>
    <div class="card"><h2>Completed school tests</h2><div class="table-wrap"><table><thead><tr><th>Test</th><th>Date</th><th>Marks</th></tr></thead><tbody>${historyRows}</tbody></table></div></div>
    <div class="card"><h2>Mock score history</h2><div class="table-wrap"><table><thead><tr><th>Exam</th><th>Date</th><th>Marks</th></tr></thead><tbody>${scoreRows}</tbody></table></div></div>
  </section>

  <section class="view" id="view-syllabus"><h1 class="view-title">Syllabus Overview</h1><div class="projections"><article class="projection-card"><span>Overall</span><strong>${overallPercent}%</strong></article><article class="projection-card"><span>Completed</span><strong>${doneTopics}</strong></article><article class="projection-card"><span>Remaining</span><strong>${totalTopics-doneTopics}</strong></article><article class="projection-card"><span>Chapters</span><strong>${data.length}</strong></article></div><input id="syllabus-search" class="search" placeholder="Find a subject, chapter or topic">${syllabusContent}</section>
  <section class="view" id="view-daily-focus"><h1 class="view-title">Daily Focus</h1><div class="card"><h2>Suggested next chapters</h2><p class="muted">Based on the first incomplete chapters in your saved syllabus.</p>${dailyFocusContent}</div></section>
  <section class="view" id="view-topic-mastery"><h1 class="view-title">Topic Mastery</h1><div class="card"><h2>Chapter mastery</h2><p class="muted">Open a chapter to review its topic checklist.</p><div class="mastery-list">${masteryContent}</div></div></section>
  <section class="view" id="view-chapter-completion"><h1 class="view-title">Chapter Completion</h1><div class="card"><h2>${data.length} chapters · ${doneTopics}/${totalTopics} topics</h2><div class="completion-list">${completionContent}</div></div></section>
  <section class="view" id="view-roadmap"><h1 class="view-title">Study Roadmap</h1><div class="card"><h2>Next incomplete chapters</h2><p class="muted">Suggested order follows the syllabus provided by your account.</p>${roadmapContent}</div></section>
  <section class="view" id="view-revision-planner"><h1 class="view-title">Revision Planner</h1><div class="card"><h2>Planned sessions</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Time</th><th>Subject</th><th>Session</th><th>Status</th></tr></thead><tbody>${sessionRows}</tbody></table></div><p class="disabled-note">Editing or syncing your plan requires the online app.</p></div></section>
  <section class="view" id="view-exam-countdown"><h1 class="view-title">Exam Countdown</h1><div class="countdowns">${countdownCards}</div><div class="card"><h2>Upcoming exam dates</h2><div class="table-wrap"><table><thead><tr><th>Exam</th><th>Date</th><th>Time</th><th>Coverage</th></tr></thead><tbody>${examRows}</tbody></table></div></div></section>
  <section class="view" id="view-performance"><h1 class="view-title">Exam Performance</h1><div class="card"><h2>Projected marks</h2><div class="projections">${projections}</div><div class="table-wrap"><table><thead><tr><th>Mock exam</th><th>Date</th><th>Score</th></tr></thead><tbody>${scoreRows}</tbody></table></div></div></section>
  <section class="view" id="view-exam-history"><h1 class="view-title">Exam History</h1><div class="card"><h2>Completed school tests</h2><div class="table-wrap"><table><thead><tr><th>Test</th><th>Date</th><th>Marks</th></tr></thead><tbody>${historyRows}</tbody></table></div></div></section>
  <section class="view" id="view-notes"><h1 class="view-title">Notes Archive</h1><div class="card"><h2>Saved study notes</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Chapter</th><th>Note</th></tr></thead><tbody>${noteRows}</tbody></table></div><p class="disabled-note">This archive includes notes attached to exported study sessions. New notes sync in the online app.</p></div></section>
  <section class="view" id="view-account"><h1 class="view-title">Account Settings</h1><div class="card"><h2>Offline copy</h2><p>This downloadable copy does not keep you signed in. Your exported syllabus and progress snapshot are stored inside this file; edits you make here remain on this device.</p><p class="muted">Online account sign-in, cloud sync and account controls remain available on qubitneet.vercel.app.</p></div><div class="card"><h2>Email report</h2><label for="offline-report-recipient">Report recipient email</label><input id="offline-report-recipient" class="search" type="email" autocomplete="email" placeholder="Enter the email address that should receive your reports"><p class="muted">Saved only in this browser. Reports use the exported data snapshot and open as addressed drafts in your email app.</p><button id="offline-report-save" class="print-button" type="button">Save email</button><div id="offline-report-status" class="disabled-note" role="status">No reports sent yet.</div><div class="button-row"><button id="offline-report-preview" class="print-button" type="button">Preview weekly report</button><button id="offline-report-send-weekly" class="print-button" type="button">Send weekly report</button>${reportPayload.exam?'<button id="offline-report-send-exam" class="print-button" type="button">Send last exam report</button>':""}</div><pre id="offline-report-preview-body" class="report-preview" hidden></pre><p class="muted">The Send buttons open a draft for your review. Automatic delivery needs an online mail service and scheduled workflow.</p></div></section>
  <section class="view" id="view-preferences"><h1 class="view-title">Study Preferences</h1><div class="card"><h2>Offline preferences</h2><p>Times are shown in India Standard Time. The offline copy preserves your account’s exported syllabus and progress and stores any checklist changes in this browser.</p><p class="muted">Changing study preferences requires the online app.</p></div></section>
</main>

<aside class="right">
  <section class="card">
    <div class="right-heading"><span>STUDY DASHBOARD</span><b>OFFLINE</b></div>
    <div class="card-label">YOUR PROGRESS</div>
    <div class="big-number" id="overall-percent">${overallPercent}%</div>
    <div class="muted" id="overall-count">${doneTopics} / ${totalTopics} subtopics</div>
    <div class="mini-stats">
      <div class="mini-stat"><strong id="stat-done">${doneTopics}</strong><small>Done</small></div>
      <div class="mini-stat"><strong id="stat-total">${totalTopics}</strong><small>Total</small></div>
      <div class="mini-stat"><strong id="stat-left">${Math.max(0, totalTopics - doneTopics)}</strong><small>Left</small></div>
    </div>
    ${subjectStats.map((item) => `<div class="subject-stat"><div class="subject-stat-head"><span>${esc(item.subject)}</span><b>${item.done}/${item.total}</b></div><div class="mini-bar"><span style="width:${item.percent}%"></span></div></div>`).join("")}
  </section>

  <section class="card focus-card"><div class="card-label">STUDY CLOCK</div><div class="clock-date" id="clock-date"></div><div class="mini-stats"><div class="mini-stat"><strong>${duration(totalSeconds)}</strong><small>Total study time</small></div><div class="mini-stat"><strong>${duration(todaySeconds)}</strong><small>Study time today</small></div></div><div class="focus-title"><span>FOCUS TIMER</span><small id="active-chapter">Choose a chapter</small></div><div class="study-clock-face" id="focus-clock">00:00</div><div class="focus-note">Logged for this chapter: <span id="focus-logged">00:00</span></div><div class="clock-actions"><button type="button" id="timer-start">▷ Start</button><button type="button" id="timer-reset">↻ Reset</button><button type="button" id="timer-log">▣ Log session</button></div></section>

  <section class="card">
    <div class="card-label">Daily progress · 7 days</div>
    <div class="daily-chart">${dailyBars}</div>
    <div class="legend"><span><i class="planned"></i>Planned</span><span><i class="actual"></i>Actual</span></div>
  </section>

  <section class="card">
    <div class="card-label">Study log · Recent sessions</div>
    <div class="recent-list">
      ${recentLogs.length ? recentLogs.map((item) => `<div class="recent-item"><strong>${esc(item.chapter_title || item.chapter_key || "Study session")}</strong><small>${duration(item.duration_seconds)} · ${esc(formatDate((item.ended_at || item.created_date || "").slice(0, 10)))}</small></div>`).join("") : '<div class="muted">No sessions recorded yet.</div>'}
    </div>
  </section>
</aside>
</div>

<script>
(function () {
  "use strict";
  var DATA = ${chapterData};
  var initial = ${progressData};
  var REPORTS = ${safeJson(reportPayload)};
  var storageKey = "neet_pulse_offline_progress_v4_" + ${Date.now()};
  var state = {};
  try {
    state = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
  } catch (error) {
    state = {};
  }
  Object.keys(initial).forEach(function (key) {
    if (initial[key] && typeof state[key] === "undefined") state[key] = true;
  });

  function topicKey(chapterKey, index) {
    return chapterKey + "#" + index;
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      /* The checklist remains interactive for this open session. */
    }
  }

  function chapterCounts(chapter) {
    var done = chapter.topics.filter(function (_, index) {
      return !!state[topicKey(chapter.key, index)];
    }).length;
    return { done: done, total: chapter.topics.length };
  }

  function updateProgress() {
    var total = 0;
    var done = 0;
    DATA.forEach(function (chapter) {
      var count = chapterCounts(chapter);
      total += count.total;
      done += count.done;
      var countNode = document.querySelector('[data-chapter-progress="' + CSS.escape(chapter.key) + '"]');
      var checkNode = document.querySelector('[data-chapter-check="' + CSS.escape(chapter.key) + '"]');
      var barNode = document.querySelector('[data-chapter-bar="' + CSS.escape(chapter.key) + '"]');
      var navNode = document.querySelector('[data-chapter-count="' + CSS.escape(chapter.key) + '"]');
      if (countNode) countNode.textContent = count.done + "/" + count.total;
      if (checkNode) checkNode.textContent = count.total > 0 && count.done === count.total ? "✓" : "○";
      if (barNode) barNode.style.width = (count.total ? (count.done / count.total) * 100 : 0) + "%";
      if (navNode) navNode.textContent = count.done + "/" + count.total;
    });

    var percent = total ? Math.round((done / total) * 100) : 0;
    var set = function (id, value) {
      var node = document.getElementById(id);
      if (node) node.textContent = value;
    };
    set("overall-summary", done + " of " + total + " ticked");
    set("overall-percent", percent + "%");
    set("overall-count", done + " / " + total + " subtopics");
    set("stat-done", done);
    set("stat-total", total);
    set("stat-left", Math.max(0, total - done));
  }

  document.querySelectorAll("[data-topic]").forEach(function (input) {
    input.addEventListener("change", function () {
      state[input.getAttribute("data-topic")] = input.checked;
      input.closest(".topic-row").classList.toggle("is-done", input.checked);
      save();
      updateProgress();
    });
  });

  document.querySelectorAll("[data-collapse]").forEach(function (button) {
    button.addEventListener("click", function () {
      var key = button.getAttribute("data-collapse");
      var list = document.querySelector('[data-topic-list="' + CSS.escape(key) + '"]');
      var expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (list) list.hidden = expanded;
    });
  });

  document.querySelectorAll("[data-subject-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      var subject = button.getAttribute("data-subject-toggle");
      var content = document.querySelector('[data-subject-content="' + CSS.escape(subject) + '"]');
      var expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (content) content.hidden = expanded;
    });
  });

  document.querySelectorAll("[data-view]").forEach(function (button) {
    button.addEventListener("click", function () {
      var name = button.getAttribute("data-view");
      document.querySelectorAll(".view").forEach(function (view) {
        view.classList.toggle("active", view.id === "view-" + name);
      });
      document.querySelectorAll("[data-view]").forEach(function (item) {
        item.classList.toggle("active", item.getAttribute("data-view") === name);
      });
      document.querySelector(".center").scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-chapter]").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll(".chapter-link").forEach(function (item) {
        item.classList.toggle("active", item === button);
      });
      document.getElementById("view-home").classList.add("active");
      document.querySelectorAll(".view").forEach(function (view) {
        view.classList.toggle("active", view.id === "view-home");
      });
      var target = document.getElementById("chapter-" + button.getAttribute("data-chapter"));
      if (target) {
        var list = target.querySelector(".topic-list");
        var head = target.querySelector("[data-collapse]");
        if (list) list.hidden = false;
        if (head) head.setAttribute("aria-expanded", "true");
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  document.querySelectorAll("[data-open-chapter]").forEach(function(button){button.addEventListener("click",function(){var key=button.getAttribute("data-open-chapter");document.querySelectorAll(".view").forEach(function(view){view.classList.toggle("active",view.id==="view-home");});var target=document.getElementById("chapter-"+key);if(target){var list=target.querySelector(".topic-list"),head=target.querySelector("[data-collapse]");if(list)list.hidden=false;if(head)head.setAttribute("aria-expanded","true");target.scrollIntoView({behavior:"smooth",block:"start"});}});});
  document.getElementById("chapter-search").addEventListener("input", function (event) {
    var query = event.target.value.trim().toLowerCase();
    document.querySelectorAll(".chapter-card").forEach(function (card) {
      var match = !query || card.textContent.toLowerCase().includes(query);
      card.hidden = !match;
    });
    document.querySelectorAll(".subject-folder").forEach(function (folder) {
      var hasVisible = Array.from(folder.querySelectorAll(".chapter-card")).some(function (card) {
        return !card.hidden;
      });
      folder.hidden = !hasVisible;
    });
    document.querySelectorAll(".chapter-link").forEach(function (button) {
      button.hidden = !!query && !button.textContent.toLowerCase().includes(query);
    });
  });

  var syllabusSearch=document.getElementById("syllabus-search"); if(syllabusSearch) syllabusSearch.addEventListener("input",function(event){var q=event.target.value.trim().toLowerCase();document.querySelectorAll("#view-syllabus .offline-chapter").forEach(function(ch){ch.hidden=!!q&&!ch.textContent.toLowerCase().includes(q);});document.querySelectorAll("#view-syllabus .card").forEach(function(card){var visible=Array.from(card.querySelectorAll(".offline-chapter")).some(function(ch){return !ch.hidden;});if(card.querySelector(".offline-chapter"))card.hidden=!visible;});});
  document.getElementById("print-page").addEventListener("click", function () {
    window.print();
  });

  var reportRecipientKey = "neet_pulse_offline_report_recipient_v1";
  var reportRecipient = document.getElementById("offline-report-recipient");
  var reportStatus = document.getElementById("offline-report-status");
  var reportPreview = document.getElementById("offline-report-preview-body");
  var savedReportEmail = "";
  try { savedReportEmail = localStorage.getItem(reportRecipientKey) || ""; } catch (e) {}
  if (reportRecipient) reportRecipient.value = savedReportEmail;
  function validReportEmail(value) { return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value); }
  function reportDraft(kind, previewOnly) {
    var recipient = reportRecipient ? reportRecipient.value.trim() : savedReportEmail;
    if (!validReportEmail(recipient)) { if (reportStatus) reportStatus.textContent = "Enter and save a valid recipient email first."; return; }
    if (recipient !== savedReportEmail) { if (reportStatus) reportStatus.textContent = "Save this recipient before preparing a report."; return; }
    var data = REPORTS[kind];
    if (!data) return;
    if (previewOnly) { if (reportPreview) { reportPreview.hidden = false; reportPreview.textContent = data.subject + "\\n\\n" + data.body; } if (reportStatus) reportStatus.textContent = "Preview ready · review below before opening the draft."; return; }
    window.location.href = "mailto:" + encodeURIComponent(recipient) + "?subject=" + encodeURIComponent(data.subject) + "&body=" + encodeURIComponent(data.body);
    if (reportStatus) reportStatus.textContent = "Email draft opened · review and send it in your email app.";
  }
  var saveReportButton = document.getElementById("offline-report-save");
  if (saveReportButton) saveReportButton.addEventListener("click", function() {
    var value = reportRecipient ? reportRecipient.value.trim() : "";
    if (!validReportEmail(value)) { if (reportStatus) reportStatus.textContent = "Enter a valid recipient email address."; return; }
    try { localStorage.setItem(reportRecipientKey, value); savedReportEmail = value; if (reportStatus) reportStatus.textContent = "Recipient saved on this device."; }
    catch (e) { if (reportStatus) reportStatus.textContent = "Could not save the recipient in this browser."; }
  });
  var previewReportButton = document.getElementById("offline-report-preview");
  if (previewReportButton) previewReportButton.addEventListener("click", function() { reportDraft("weekly", true); });
  var sendWeeklyButton = document.getElementById("offline-report-send-weekly");
  if (sendWeeklyButton) sendWeeklyButton.addEventListener("click", function() { reportDraft("weekly", false); });
  var sendExamButton = document.getElementById("offline-report-send-exam");
  if (sendExamButton) sendExamButton.addEventListener("click", function() { reportDraft("exam", false); });

  updateProgress();
  var selectedChapter = DATA[0] || null, timerSeconds = 0, timerHandle = null;
  function clockText(n){return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
  function paintClock(){var el=document.getElementById("focus-clock");if(el)el.textContent=clockText(timerSeconds);}
  document.querySelectorAll("[data-chapter]").forEach(function(btn){btn.addEventListener("click",function(){selectedChapter=DATA.find(function(ch){return ch.key===btn.getAttribute("data-chapter");})||selectedChapter;var label=document.getElementById("active-chapter");if(label&&selectedChapter)label.textContent=selectedChapter.title;});});
  document.getElementById("timer-start").addEventListener("click",function(){if(!timerHandle)timerHandle=setInterval(function(){timerSeconds++;paintClock();},1000);});
  document.getElementById("timer-reset").addEventListener("click",function(){clearInterval(timerHandle);timerHandle=null;timerSeconds=0;paintClock();});
  document.getElementById("timer-log").addEventListener("click",function(){if(timerSeconds<1||!selectedChapter)return;var k="neet_pulse_offline_sessions_v1",rows=[];try{rows=JSON.parse(localStorage.getItem(k)||"[]");}catch(e){}rows.unshift({chapter:selectedChapter.title,seconds:timerSeconds,date:new Date().toISOString()});try{localStorage.setItem(k,JSON.stringify(rows));}catch(e){}var el=document.getElementById("focus-logged");if(el)el.textContent=clockText(timerSeconds);timerSeconds=0;paintClock();});
  function updateClockDate(){var el=document.getElementById("clock-date");if(el){var n=new Date();el.textContent=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true}).format(n)+" · "+new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",weekday:"short",day:"numeric",month:"short",timeZoneName:"short"}).format(n);}}
  updateClockDate();setInterval(updateClockDate,1000);
})();
</script>
</body>
</html>`;
}

