import { formatDate } from "@/lib/istTime";

// Sessions whose day passed without being marked done. Rescheduling moves the same record (never a copy).
export default function MissedPanel({ overdue, onReschedule, onDismiss }) {
  if (!overdue.length) return null;
  const btn = "min-h-[44px] select-none rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted md:min-h-[32px] md:text-[14px]";
  return (
    <section className="rounded-lg border border-destructive/40 bg-destructive/10 p-3" aria-label="Missed sessions">
      <h3 className="text-[14px] font-bold text-destructive">Missed sessions ({overdue.length})</h3>
      <ul className="mt-2 space-y-2">
        {overdue.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-2">
            <div className="min-w-0 flex-1 text-[14px] md:text-[14px] text-foreground">
              {s.title} <span className="text-muted-foreground">· {s.duration_min} min · planned {formatDate(s.date)}</span>
            </div>
            <button type="button" className={btn} onClick={() => onReschedule(s)}>Reschedule</button>
            <button type="button" className={btn} onClick={() => onDismiss(s.id)}>Mark missed</button>
          </li>
        ))}
      </ul>
    </section>
  );
}