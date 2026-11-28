import { Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
        <div className="whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d4af37]">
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
        <Select value={activeKey || undefined} onValueChange={onSelect}>
          <SelectTrigger aria-label="Choose a chapter" className="chapter-select min-h-[44px] rounded-lg border-[#493916] bg-[#080808] text-[14px] font-semibold text-[#f2cf65] shadow-[inset_0_1px_0_rgba(255,255,255,.04)] transition hover:border-[#d4af37] focus:ring-[#d4af37]">
            <SelectValue placeholder="Choose a chapter">
              {selectedChapter ? `${selectedChapter.title}  ·  ${selectedStats.done}/${selectedStats.total}` : "Choose a chapter"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="chapter-select-menu border-[#493916] bg-[#050505] text-[#f5f1e4] shadow-[0_18px_48px_rgba(0,0,0,.72)]">
            {visible.map((chapter) => {
              const itemStats = stats.byChapter[chapter.key] || { done: 0, total: chapter.topics.length };
              return (
                <SelectItem key={chapter.key} value={chapter.key} className="chapter-select-item pr-10 text-[#eee8d7] focus:bg-[#211b0b] focus:text-[#f7db84]">
                  <span className="flex w-full items-center justify-between gap-4">
                    <span className="truncate">{chapter.title}</span>
                    <span className="shrink-0 text-xs tabular-nums text-[#d4af37]">{itemStats.done}/{itemStats.total}</span>
                  </span>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {visible.length === 0 && <p className="px-1 py-3 text-sm text-[#c8c1b1]">No matching chapters.</p>}
      </nav>

      <div className="flex flex-none gap-1.5 border-t border-border pt-2">
        <button
          type="button"
          onClick={onExpandAll}
          className="chapter-utility-button min-h-[44px] flex-1 select-none rounded-md border border-[#30250e] bg-[#060606] px-2 py-2 text-[14px] font-semibold text-[#d4af37] transition hover:border-[#493916] hover:bg-[#100d06] hover:text-[#f2cf65]"
        >
          Expand all
        </button>
        <button
          type="button"
          onClick={onCollapseAll}
          className="chapter-utility-button min-h-[44px] flex-1 select-none rounded-md border border-[#30250e] bg-[#060606] px-2 py-2 text-[14px] font-semibold text-[#d4af37] transition hover:border-[#493916] hover:bg-[#100d06] hover:text-[#f2cf65]"
        >
          Collapse all
        </button>
      </div>

      <div className="mt-2 flex-none">{footer}</div>
    </aside>
  );
}
