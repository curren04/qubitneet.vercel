import { ChevronDown } from "lucide-react";
import { topicId, SUBJECT_COLORS } from "@/lib/chapterSeed";
import { cn } from "@/lib/utils";

export default function ChapterCard({
  chapter,
  progress,
  completed,
  collapsed,
  onToggleCollapse,
  onToggleTopic,
  onToggleChapter,
  searchQuery,
}) {
  const done = chapter.topics.filter((_, index) => progress[topicId(chapter.key, index)]).length;
  const total = chapter.topics.length;
  const percent = total ? (done / total) * 100 : 0;
  const accent = SUBJECT_COLORS[chapter.subject] || "#e3e1da";
  const query = searchQuery.trim().toLowerCase();

  return (
    <article
      id={`chapter-${chapter.key}`}
      className="mb-1.5 scroll-mt-3 overflow-hidden rounded-md border border-[#303135] bg-black transition-colors hover:border-[#574a29]"
    >
      <div
        onClick={() => onToggleCollapse(chapter.key)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onToggleCollapse(chapter.key);
          }
        }}
        aria-label={collapsed ? "Expand chapter" : "Collapse chapter"}
        className="flex min-h-[44px] cursor-pointer select-none items-center gap-2 bg-black px-3 py-2 transition-colors hover:bg-[#050504]"
      >
        <input
          type="checkbox"
          checked={completed}
          onChange={() => onToggleChapter(chapter)}
          onClick={(event) => event.stopPropagation()}
          aria-label={`Mark ${chapter.title} complete`}
          className="h-5 w-5 flex-none cursor-pointer"
          style={{ accentColor: accent }}
        />
        <h3 className="min-w-0 flex-1 truncate select-text text-[14px] font-semibold text-foreground">
          {chapter.title}
        </h3>
        <small
          className={cn("whitespace-nowrap text-[14px] tabular-nums", completed ? "font-semibold" : "text-[#c5c6c8]")}
          style={completed ? { color: accent } : undefined}
        >
          {done}/{total}
        </small>
        <ChevronDown className={cn("h-4 w-4 flex-none text-muted-foreground transition-transform", collapsed && "-rotate-90")} />
      </div>

      {!collapsed && (
        <>
          <div className="px-3 pt-1 text-[14px] uppercase tracking-[0.06em] text-muted-foreground">
            {chapter.subject} · {total} subtopics
          </div>
          {chapter.pdfNote && <div className="px-3 pt-1 text-[14px] italic text-muted-foreground">{chapter.pdfNote}</div>}
          <div className="mx-3 my-1.5 h-[3px] overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${percent}%`, backgroundColor: accent }} />
          </div>
          <div className="grid gap-1 px-2 pb-2 pt-1">
            {chapter.topics.map((topic, index) => {
              const isDone = !!progress[topicId(chapter.key, index)];
              const highlight = query && topic.toLowerCase().includes(query) && !isDone;
              return (
                <label
                  key={index}
                  className={cn(
                    "flex min-h-[44px] cursor-pointer items-start gap-2 rounded px-2 py-2 text-[14px] leading-snug transition-colors",
                    isDone ? "bg-[#030303] text-[#a9a49a]" : highlight ? "bg-[#11100c] text-foreground ring-1 ring-inset ring-[#77797d]" : "bg-black text-foreground hover:bg-[#050504]",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => onToggleTopic(chapter.key, index)}
                    className="mt-[2px] h-5 w-5 flex-none cursor-pointer"
                    style={{ accentColor: accent }}
                  />
                  <span className={cn("select-text", isDone && "line-through")}>{topic}</span>
                </label>
              );
            })}
          </div>
        </>
      )}
    </article>
  );
}

