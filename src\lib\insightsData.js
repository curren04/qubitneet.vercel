import { subjectOfChapter } from "@/lib/chapterSeed";
import { addDays, dateOfIso, formatDate } from "@/lib/istTime";

export const lastDays = (today, n) => Array.from({ length: n }, (_, i) => addDays(today, i - n + 1));

// Actual study time comes only from the study log (timer sessions and explicit manual entries).
export function logMinutesByDate(logs) {
  const map = {};
  logs.forEach((l) => {
    const date = dateOfIso(l.ended_at || l.created_date);
    map[date] = (map[date] || 0) + (l.duration_seconds || 0) / 60;
  });
  return map;
}

export function plannedMinutesByDate(sessions) {
  const map = {};
  sessions
    .filter((s) => s.kind !== "buffer")
    .forEach((s) => {
      map[s.date] = (map[s.date] || 0) + (s.duration_min || 0);
    });
  return map;
}

export function dailySeries(logs, sessions, today, n) {
  const actual = logMinutesByDate(logs);
  const planned = plannedMinutesByDate(sessions);
  return lastDays(today, n).map((date) => ({
    date,
    label: formatDate(date, { weekday: undefined, year: undefined }),
    planned: Math.round(((planned[date] || 0) / 60) * 10) / 10,
    actual: Math.round(((actual[date] || 0) / 60) * 10) / 10,
  }));
}

export function subjectMinutes(logs) {
  const map = {};
  logs.forEach((l) => {
    const subject = subjectOfChapter(l.chapter_key);
    map[subject] = (map[subject] || 0) + (l.duration_seconds || 0) / 60;
  });
  return Object.entries(map).map(([subject, minutes]) => ({ subject, hours: Math.round((minutes / 60) * 10) / 10 }));
}

export function streaks(minutesByDate, today, goal) {
  const run = (ok) => {
    let day = ok(today) ? today : addDays(today, -1);
    let count = 0;
    while (ok(day)) {
      count += 1;
      day = addDays(day, -1);
    }
    return count;
  };
  const studied = (d) => (minutesByDate[d] || 0) > 0;
  const goalMet = (d) => goal > 0 && (minutesByDate[d] || 0) >= goal;
  return {
    studyStreak: run(studied),
    goalStreak: run(goalMet),
    studiedLast14: lastDays(today, 14).filter(studied).length,
  };
}