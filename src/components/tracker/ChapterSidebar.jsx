import { Search } from "lucide-react";
import { SUBJECT_COLORS } from "@/lib/chapterSeed";
import { cn } from "@/lib/utils";

export default function ChapterSidebar({
  chapters,
  stats,
  activeKey,
  onSelect,
  query,
  onQuery,
  onExpandAll,
  onCollapseAll,
  footer,
  className,
  title = "NEET Pulse",
  subtitle,
}) {
  const visible = chapters.filter(
    (chapter) => !query.trim() || chapter.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <aside
      className={cn(
        "thin-scroll flex h-full min-h-0 flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain border-border bg-background px-3 py-4",
        className,
      )}
    >
      <div className="select-none flex-none border-b border-border px-1 pb-3">
        <div className="whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#c9b58f]">
          NEET revision tracker
        </div>
        <h1 className="mt-1.5 text-[20px] font-bold leading-[1.06] tracking-tight text-foreground">
          {title}
        </h1>
        {subtitle && <div className="mt-1 text-[14px] text-muted-foreground">{subtitle}</div>}
      </div>

      <div className="relative mt-3 flex-none">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search chapters…"
          className="min-h-[44px] w-full rounded-lg border border-input bg-card pl-8 pr-2.5 text-[14px] text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
        />
      </div>

      <div className="mt-3 flex-none whitespace-nowrap px-1 text-[11px] font-extrabold tracking-[0.13em] text-muted-foreground">
        CHAPTER NAVIGATION
      </div>

      <nav aria-label="Chapter navigation" className="mt-1 flex-none space-y-1 px-1 pb-2">
        {visible.map((chapter) => {
          const itemStats = stats.byChapter[chapter.key] || { done: 0, total: chapter.topics.length };
          const isActive = chapter.key === activeKey;
          return (
            <button
              key={chapter.key}
              type="button"
              onClick={() => onSelect(chapter.key)}
              className={cn(
                "flex min-h-[44px] w-full select-none items-center gap-2 rounded-md border px-2.5 py-2 text-left text-[14px] leading-tight transition-colors",
                isActive
                  ? "border-ring bg-muted text-foreground"
                  : "border-border bg-card text-foreground hover:border-ring hover:bg-accent",
              )}
            >
              <span
                className="h-2 w-2 flex-none rounded-full"
                style={{ backgroundColor: SUBJECT_COLORS[chapter.subject] || "hsl(var(--muted-foreground))" }}
              />
              <span className="min-w-0 flex-1 truncate">{chapter.title}</span>
              <span className="whitespace-nowrap text-[14px] tabular-nums text-muted-foreground">
                {itemStats.done}/{itemStats.total}
              </span>
            </button>
          );
        })}
        {visible.length === 0 && (
          <p className="px-1 py-3 text-[14px] text-muted-foreground">No matching chapters.</p>
        )}
      </nav>

      <div className="flex flex-none gap-1.5 border-t border-border pt-2">
        <button
          type="button"
          onClick={onExpandAll}
          className="min-h-[44px] flex-1 select-none rounded-md border border-input bg-accent px-2 py-2 text-[14px] font-semibold text-foreground hover:bg-muted"
        >
          Expand all
        </button>
        <button
          type="button"
          onClick={onCollapseAll}
          className="min-h-[44px] flex-1 select-none rounded-md border border-input bg-accent px-2 py-2 text-[14px] font-semibold text-foreground hover:bg-muted"
        >
          Collapse all
        </button>
      </div>

      <div className="mt-2 flex-none">{footer}</div>
    </aside>
  );
}

