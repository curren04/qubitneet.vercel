import { Flame } from "lucide-react";
import { lastDays, logMinutesByDate, plannedMinutesByDate, streaks } from "@/lib/insightsData";

const hours = (min) => `${(min / 60).toFixed(1)} h`;

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-md border border-border bg-accent px-2.5 py-2">
      <b className="block text-[16px] tabular-nums text-foreground">{value}</b>
      <span className="text-[14px] text-muted-foreground">{label}</span>
      {sub && <span className="block text-[14px] text-muted-foreground">{sub}</span>}
    </div>
  );
}

// Actual time is only what the study log holds (timer sessions and the minutes you enter yourself).
export default function AccountabilityStats({ logs, sessions, prefs, today }) {
  const actual = logMinutesByDate(logs);
  const planned = plannedMinutesByDate(sessions);
  const week = lastDays(today, 7);
  const weekActual = week.reduce((s, d) => s + (actual[d] || 0), 0);
  const weekPlanned = week.reduce((s, d) => s + (planned[d] || 0), 0);
  const goal = prefs.daily_goal_minutes;
  const todayActual = actual[today] || 0;
  const todaySessions = sessions.filter((s) => s.date === today && s.kind !== "buffer");
  const { studyStreak, goalStreak, studiedLast14 } = streaks(actual, today, goal);
  const pct = goal ? Math.min(100, Math.round((todayActual / goal) * 100)) : 0;

  return (
    <section className="rounded-lg border border-border bg-card p-3" aria-label="Accountability">
      <h3 className="text-[14px] font-bold text-foreground">Today's goal</h3>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-[#e3e1da]" style={{ width: `${pct}%` }} /></div>
      <p className="mt-1 text-[14px] text-muted-foreground">{hours(todayActual)} logged of a {hours(goal)} goal ({pct}%)</p>
      <div className="mt-2 grid grid-cols-1 gap-1.5 min-[360px]:grid-cols-2 sm:grid-cols-4">
        <Stat label="Planned today" value={hours(planned[today] || 0)} />
        <Stat label="Sessions done today" value={`${todaySessions.filter((s) => s.status === "done").length}/${todaySessions.length}`} />
        <Stat label="Week: actual / planned" value={`${hours(weekActual)}`} sub={`of ${hours(weekPlanned)} planned`} />
        <Stat label="Studied (last 14 days)" value={`${studiedLast14}/14`} />
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[14px] text-muted-foreground">
        <Flame className="h-3.5 w-3.5 text-[#c7c8cb]" /> Study streak {studyStreak} day{studyStreak === 1 ? "" : "s"} · goal streak {goalStreak} day{goalStreak === 1 ? "" : "s"}
      </p>
    </section>
  );
}

