import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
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
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const visible = chapters.filter(
    (chapter) => !query.trim() || chapter.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const selectedChapter = chapters.find((chapter) => chapter.key === activeKey);
  const selectedStats = selectedChapter
    ? stats.byChapter[selectedChapter.key] || { done: 0, total: selectedChapter.topics.length }
    : null;

  return (
    <aside
      className={cn(
        "thin-scroll flex h-full min-h-0 flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain border-border bg-background px-3 py-4",
        className,
      )}
    >
      <div className="select-none flex-none border-b border-border px-1 pb-3">
        <div className="whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#e3e1da]">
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

      <nav aria-label="Chapter navigation" className="mt-1 flex-none px-1 pb-3">
        <button
          type="button"
          aria-label="Toggle chapter navigation"
          aria-controls="chapter-navigation-list"
          aria-expanded={chaptersOpen || !!query.trim()}
          onClick={() => setChaptersOpen((open) => !open)}
          className="chapter-navigation-trigger flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2.5 text-left text-[13px] font-semibold text-[#e8e8e8] transition"
        >
          <span className="min-w-0 flex-1 truncate" title={selectedChapter?.title}>
            {selectedChapter ? selectedChapter.title : "Choose a chapter"}
          </span>
          {selectedStats && <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{selectedStats.done}/{selectedStats.total}</span>}
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#d2d0c8] transition-transform duration-200", (chaptersOpen || !!query.trim()) && "rotate-180")} />
        </button>
        {(chaptersOpen || !!query.trim()) && (
          <div id="chapter-navigation-list" className="chapter-navigation-list thin-scroll mt-1 max-h-[42dvh] overflow-y-auto rounded-lg p-1" aria-label="All chapters">
            {visible.map((chapter) => {
              const itemStats = stats.byChapter[chapter.key] || { done: 0, total: chapter.topics.length };
              const selected = chapter.key === activeKey;
              return (
                <button
                  type="button"
                  key={chapter.key}
                  aria-current={selected ? "page" : undefined}
                  onClick={() => onSelect(chapter.key)}
                  className={cn("chapter-navigation-item flex min-h-[38px] w-full items-center gap-2 rounded-md px-2.5 text-left text-[12px] transition", selected && "is-active")}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: SUBJECT_COLORS[chapter.subject] || "#a2a4a8" }} />
                  <span className="min-w-0 flex-1 truncate" title={chapter.title}>{chapter.title}</span>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{itemStats.done}/{itemStats.total}</span>
                </button>
              );
            })}
            {visible.length === 0 && <p className="px-2.5 py-2 text-sm text-muted-foreground">No matching chapters.</p>}
          </div>
        )}
      </nav>

      <div className="flex flex-none gap-1.5 border-t border-border pt-2">
        <button
          type="button"
          onClick={onExpandAll}
          className="chapter-utility-button min-h-[44px] flex-1 select-none rounded-md border border-[#252525] bg-[#060606] px-2 py-2 text-[14px] font-semibold text-[#e3e1da] transition hover:border-[#353535] hover:bg-[#101010] hover:text-[#f2f0e8]"
        >
          Expand all
        </button>
        <button
          type="button"
          onClick={onCollapseAll}
          className="chapter-utility-button min-h-[44px] flex-1 select-none rounded-md border border-[#252525] bg-[#060606] px-2 py-2 text-[14px] font-semibold text-[#e3e1da] transition hover:border-[#353535] hover:bg-[#101010] hover:text-[#f2f0e8]"
        >
          Collapse all
        </button>
      </div>

      <div className="mt-2 flex-none">{footer}</div>
    </aside>
  );
}

