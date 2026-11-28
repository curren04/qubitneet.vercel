import { SUBJECT_COLORS } from "@/lib/chapterSeed";
import { pct } from "@/lib/progress";
import { cn } from "@/lib/utils";

function Bar({ value, color = "#d9b661", className }) {
  return (
    <div className={cn("select-none h-[5px] overflow-hidden rounded-full bg-muted", className)}>
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{ width: `${value}%`, backgroundColor: color }}
      />
    </div>
  );
}

export default function ProgressPanel({ chapters, stats, accent = "#d9b661", footer, className }) {
  return (
    <div className={className}>
      <div className="select-none rounded-[11px] border border-border bg-card p-3">
        <h3 className="text-[14px] font-extrabold tracking-[0.15em] text-muted-foreground">YOUR PROGRESS</h3>
        <div className="mt-1.5 flex items-end gap-2">
          <div className="text-[32px] font-extrabold leading-none tracking-tight text-foreground">
            {stats.percent}%
          </div>
          <div className="pb-1 text-[14px] text-muted-foreground">of syllabus</div>
        </div>
        <Bar value={stats.percent} color={accent} className="my-2 h-[7px]" />
        <div className="text-[14px] text-muted-foreground">
          {stats.chaptersComplete} / {stats.chapterCount} chapters complete
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {[
            { label: "Done", value: stats.done },
            { label: "Total", value: stats.total },
            { label: "Left", value: stats.remaining },
            { label: "Chapters", value: stats.chapterCount },
          ].map((stat) => (
            <div key={stat.label} className="rounded-md border border-border bg-accent px-2 py-1.5">
              <b className="block text-[15px] font-bold tabular-nums leading-tight text-foreground">
                {stat.value}
              </b>
              <span className="text-[14px] uppercase tracking-[0.08em] text-muted-foreground">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        <div className="my-3 h-px bg-border" />
        <div className="text-[14px] font-extrabold tracking-[0.13em] text-muted-foreground">SUBJECTS</div>
        <div className="mt-1 space-y-1.5">
          {stats.subjects.map((s) => (
            <div key={s.subject}>
              <div className="flex items-baseline justify-between text-[14px] text-foreground">
                <span className="flex items-center gap-1.5">
                  <i
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: SUBJECT_COLORS[s.subject] || "hsl(var(--muted-foreground))" }}
                  />
                  {s.subject}
                </span>
                <b className="tabular-nums text-[14px] font-semibold text-muted-foreground">
                  {s.done}/{s.total}
                </b>
              </div>
              <Bar value={s.percent} color={SUBJECT_COLORS[s.subject] || accent} className="mt-1 h-[3px]" />
            </div>
          ))}
        </div>

        <div className="my-3 h-px bg-border" />
        <div className="text-[14px] font-extrabold tracking-[0.13em] text-muted-foreground">CHAPTERS</div>
        <div className="mt-1 space-y-1.5">
          {chapters.map((c) => {
            const row = stats.byChapter[c.key] || { done: 0, total: c.topics.length };
            return (
              <div key={c.key} className="text-[14px] leading-tight text-foreground">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="line-clamp-1">{c.title}</span>
                  <b className="whitespace-nowrap tabular-nums text-[14px] font-semibold text-muted-foreground">
                    {pct(row.done, row.total)}%
                  </b>
                </div>
                <Bar value={pct(row.done, row.total)} color={SUBJECT_COLORS[c.subject] || accent} className="mt-1 h-[3px]" />
              </div>
            );
          })}
        </div>
      </div>
      {footer}
    </div>
  );
}

