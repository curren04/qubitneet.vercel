import { SUBJECT_ORDER, topicId } from "@/lib/chapterSeed";
import { addDays, addMinutes, weekdayOf } from "@/lib/istTime";

export const DEFAULT_PREFS = {
  weekday_minutes: 720,
  weekend_minutes: 720,
  buffer_percent: 3,
  daily_goal_minutes: 180,
  start_time: "10:00",
  end_time: "23:59",
  rest_day: -1,
  rest_days: [],
  minutes_per_subtopic: 12,
  max_sessions_per_day: 999999999,
  min_session_minutes: 15,
  max_session_minutes: 45,
  break_minutes: 5,
  distribution_strategy: "respect_subject_priority",
  subject_priority: { Physics: 3, Chemistry: 3, Botany: 2, Zoology: 1 },
};

const PRIORITY_NAME = { 1: "low", 2: "medium", 3: "high" };
const PRIORITY_FACTOR = { 1: 0.8, 2: 1, 3: 1.3 };

export const dayCapacity = (prefs, date) => {
  const weekend = [0, 6].includes(weekdayOf(date));
  const base = weekend ? prefs.weekend_minutes : prefs.weekday_minutes;
  const window = Math.max(0, timeMinutes(prefs.end_time || "23:59") - timeMinutes(prefs.start_time || "10:00"));
  return Math.min(window, Math.max(0, Math.round((base * (100 - prefs.buffer_percent)) / 100)));
};

const timeMinutes = (value) => {
  const [hours, minutes] = String(value || "0:0").split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};
const isRestDay = (prefs, date) => (prefs.rest_days || []).includes(weekdayOf(date)) || prefs.rest_day === weekdayOf(date);

// Builds study sessions from today to the day before the exam. Only unfinished subtopics are planned.
// `loadByDate` holds minutes already committed (done / kept sessions) so days are not overfilled.
export function generatePlan({ exam, chapters, progress, prefs, today, loadByDate = {} }) {
  const lastDay = addDays(exam.date, -1);
  if (lastDay < today) return { sessions: [], needMin: 0, capMin: 0, shortfallMin: 0 };

  const priority = { ...DEFAULT_PREFS.subject_priority, ...(prefs.subject_priority || {}) };
  const queues = {};
  let needMin = 0;
  chapters.forEach((chapter) => {
    const remaining = chapter.topics.filter((_, i) => !progress[topicId(chapter.key, i)]).length;
    if (!remaining) return;
    const p = priority[chapter.subject] || 2;
    const need = remaining * prefs.minutes_per_subtopic * PRIORITY_FACTOR[p];
    needMin += need;
    (queues[chapter.subject] ||= []).push({ chapter, need, p });
  });

  const days = [];
  for (let d = today; d <= lastDay; d = addDays(d, 1)) {
    if (isRestDay(prefs, d)) continue;
    const cap = Math.max(0, dayCapacity(prefs, d) - (loadByDate[d] || 0));
    if (cap >= (prefs.min_session_minutes || 15)) days.push({ date: d, cap });
  }
  const capMin = days.reduce((s, d) => s + d.cap, 0);
  const scale = needMin > 0 ? Math.min(1, capMin / needMin) : 1;
  Object.values(queues).forEach((q) => q.forEach((item) => (item.need *= scale)));

  const subjects = SUBJECT_ORDER.filter((s) => queues[s]?.length);
  const sessions = [];
  let turn = 0;
  days.forEach(({ date, cap }) => {
    let left = cap;
    let cursor = prefs.start_time || "17:00";
    let sessionCount = 0;
    const maxSessions = Number(prefs.max_sessions_per_day) || 999999999;
    while (left >= (prefs.min_session_minutes || 15) && sessionCount < maxSessions && timeMinutes(prefs.end_time || "23:59") - timeMinutes(cursor) >= (prefs.min_session_minutes || 15)) {
      const live = subjects.filter((s) => queues[s].length);
      if (!live.length) break;
      const ordered = prefs.distribution_strategy === "respect_subject_priority"
        ? live.flatMap((s) => Array(Math.max(1, priority[s] || 2)).fill(s))
        : live;
      const subject = ordered[turn++ % ordered.length];
      const item = queues[subject][0];
      const minBlock = Number(prefs.min_session_minutes) || 15;
      const maxBlock = Number(prefs.max_session_minutes) || 45;
      const endRoom = timeMinutes(prefs.end_time || "23:59") - timeMinutes(cursor);
      const block = Math.min(maxBlock, Math.floor(Math.min(item.need, left, endRoom) / 5) * 5);
      if (block < minBlock) break;
      sessions.push({
        exam_id: exam.id,
        date,
        start_time: cursor,
        duration_min: block,
        subject,
        chapter_key: item.chapter.key,
        title: item.chapter.title,
        priority: PRIORITY_NAME[item.p],
        kind: "study",
        status: "planned",
      });
      const rest = Number(prefs.break_minutes) || 0;
      cursor = addMinutes(cursor, block + rest);
      left -= block + rest;
      sessionCount += 1;
      item.need -= block;
      if (item.need < 10) queues[subject].shift();
    }
    const base = [0, 6].includes(weekdayOf(date)) ? prefs.weekend_minutes : prefs.weekday_minutes;
    const buffer = Math.round((base * prefs.buffer_percent) / 100 / 5) * 5;
    if (buffer >= 10 && sessions.some((s) => s.date === date)) {
      sessions.push({
        exam_id: exam.id,
        date,
        start_time: cursor,
        duration_min: buffer,
        subject: "",
        chapter_key: "",
        title: "Buffer / catch-up",
        priority: "low",
        kind: "buffer",
        status: "planned",
      });
    }
  });

  return { sessions, needMin: Math.round(needMin), capMin, shortfallMin: Math.max(0, Math.round(needMin - capMin)) };
}

// Next day (from today) with room for a missed session, before the exam day.
export function findRescheduleDate({ session, sessions, prefs, today, examDate }) {
  const lastDay = addDays(examDate, -1);
  for (let d = today; d <= lastDay; d = addDays(d, 1)) {
    if (isRestDay(prefs, d)) continue;
    const used = sessions
      .filter((s) => s.id !== session.id && s.date === d && s.kind !== "buffer" && s.status !== "missed")
      .reduce((sum, s) => sum + (s.duration_min || 0), 0);
    if (used + session.duration_min <= dayCapacity(prefs, d) + 30) return d;
  }
  return null;
}

