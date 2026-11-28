import { Trash2 } from "lucide-react";
import { formatHMS } from "./StudyClock";

function timeAgo(iso) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function StudyLogPanel({ logs, totals, onDelete }) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todaySeconds = logs
    .filter((l) => new Date(l.created_date || l.ended_at) >= startOfToday)
    .reduce((s, l) => s + (l.duration_seconds || 0), 0);

  return (
    <div className="select-none rounded-[11px] border border-border bg-card p-3">
      <h3 className="text-[14px] font-extrabold tracking-[0.15em] text-muted-foreground">STUDY LOG</h3>

      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <div className="rounded-md border border-border bg-accent px-2 py-1.5">
          <b className="block text-[14px] font-bold tabular-nums leading-tight text-foreground">
            {formatHMS(totals.overall || 0)}
          </b>
          <span className="text-[14px] uppercase tracking-[0.08em] text-muted-foreground">Total time</span>
        </div>
        <div className="rounded-md border border-border bg-accent px-2 py-1.5">
          <b className="block text-[14px] font-bold tabular-nums leading-tight text-foreground">
            {formatHMS(todaySeconds)}
          </b>
          <span className="text-[14px] uppercase tracking-[0.08em] text-muted-foreground">Today</span>
        </div>
      </div>

      <div className="my-2.5 h-px bg-border" />
      <div className="text-[14px] font-extrabold tracking-[0.13em] text-muted-foreground">RECENT SESSIONS</div>

      <div className="thin-scroll mt-1.5 max-h-[240px] space-y-1 overflow-y-auto">
        {logs.length === 0 && (
          <div className="rounded-md border border-border bg-accent px-2 py-2 text-[14px] text-muted-foreground">
            No sessions logged yet. Start the timer for a chapter, then log it.
          </div>
        )}
        {logs.map((l) => (
          <div
            key={l.id}
            className="flex items-start gap-2 rounded-md border border-border bg-accent px-2 py-1.5"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate select-text text-[14px] font-semibold text-foreground">
                {l.chapter_title || l.chapter_key}
              </div>
              <div className="text-[14px] tabular-nums text-muted-foreground">
                {formatHMS(l.duration_seconds)} · {timeAgo(l.created_date || l.ended_at)}
              </div>
              {l.note && <div className="truncate select-text text-[14px] text-muted-foreground">{l.note}</div>}
            </div>
            <button
              onClick={() => onDelete(l.id)}
              aria-label="Delete log entry"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded p-1 text-muted-foreground select-none hover:bg-muted hover:text-foreground md:min-h-[32px] md:min-w-[32px]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}