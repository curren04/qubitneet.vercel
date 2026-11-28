import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { localClient } from "@/api/localClient";
import { formatDate } from "@/lib/istTime";
import { logMinutesByDate, plannedMinutesByDate } from "@/lib/insightsData";

// End-of-day review: shows the day's plan vs the logged time, then saves your own reflection.
export default function DayReviewCard({ logs, sessions, prefs, today }) {
  const [record, setRecord] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const page = await localClient.entities.DayReview.filter({ date: today }, { limit: 1 });
      const r = (page?.items || [])[0] || null;
      setRecord(r);
      setText(r?.reflection || "");
    } catch {
      toast.error("Could not load today's review.");
    }
  }, [today]);

  useEffect(() => {
    load();
  }, [load]);

  const planned = plannedMinutesByDate(sessions)[today] || 0;
  const actual = logMinutesByDate(logs)[today] || 0;
  const todays = sessions.filter((s) => s.date === today && s.kind !== "buffer");
  const done = todays.filter((s) => s.status === "done").length;
  const goalMet = actual >= prefs.daily_goal_minutes;

  const save = async () => {
    setBusy(true);
    const payload = { date: today, goal_minutes: prefs.daily_goal_minutes, planned_minutes: Math.round(planned), actual_minutes: Math.round(actual), reflection: text };
    try {
      if (record) await localClient.entities.DayReview.update(record.id, payload);
      else await localClient.entities.DayReview.create(payload);
      toast.success("Day reviewed");
      await load();
    } catch {
      toast.error("Review could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-lg border border-border bg-card p-3" aria-label="End-of-day review">
      <h3 className="text-[14px] font-bold text-foreground">End-of-day review · {formatDate(today)}</h3>
      <p className="mt-1 text-[14px] text-muted-foreground">
        Planned {(planned / 60).toFixed(1)} h · logged {(actual / 60).toFixed(1)} h · {done}/{todays.length} sessions done · goal {goalMet ? "met" : "not met yet"}
      </p>
      <textarea
        aria-label="What went well and what to change tomorrow"
        className="mt-2 min-h-[80px] w-full rounded-md border border-input bg-background p-2 text-[14px] text-foreground"
        placeholder="What went well? What will you change tomorrow?"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="button" disabled={busy} onClick={save} className="mt-2 min-h-[44px] select-none rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted disabled:opacity-50 md:min-h-[36px]">
        {record ? "Update review" : "Close the day"}
      </button>
    </section>
  );
}
