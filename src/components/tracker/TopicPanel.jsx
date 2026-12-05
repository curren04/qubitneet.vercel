import { Search } from "lucide-react";
import ChapterCard from "./ChapterCard";
import SubjectFolder from "./SubjectFolder";
import PullToRefresh from "./PullToRefresh";
import RevisionChecklist from "./RevisionChecklist";
import { SUBJECT_ORDER, topicId } from "@/lib/chapterSeed";

export default function TopicPanel({
  chapters,
  progress,
  stats,
  query,
  onToggleTopic,
  onToggleChapter,
  openChapters,
  onToggleOpen,
  closedSubjects,
  onToggleSubject,
  headerSlot,
  onRefresh,
  className,
  footerSlot,
}) {
  const q = query.trim().toLowerCase();
  const visible = chapters.filter((c) => !q || c.title.toLowerCase().includes(q) || c.topics.some((t) => t.toLowerCase().includes(q)));

  return (
    <PullToRefresh className={className} onRefresh={onRefresh}>
      <div className="mx-auto max-w-[980px]">
        {headerSlot}
        <section className="mb-4" aria-labelledby="preparation-checklist-heading">
          <header className="mb-3 mt-4 flex items-end justify-between gap-2 border-b border-border/70 pb-2">
            <div className="min-w-0">
              <h2 id="preparation-checklist-heading" className="gold-metallic text-[15px] font-extrabold tracking-[0.08em]">YOUR PREPARATION CHECKLIST</h2>
              <p className="mt-1 text-[13px] leading-snug text-muted-foreground">Track each scheduled exam, its lessons, and revision resources here. Your progress is saved to your account.</p>
            </div>
            <span className="flex-none pb-0.5 text-[12px] font-semibold text-muted-foreground">{chapters.length} chapters</span>
          </header>
          <RevisionChecklist />
          <div className="mb-3 flex items-center gap-2 text-[14px] text-muted-foreground">
            <Search className="h-3 w-3" />
            {stats.done} of {stats.total} ticked
          </div>

          {visible.length === 0 && (
            <div className="rounded-lg border border-border bg-card p-6 text-center text-[14px] text-muted-foreground">
              Nothing matches “{query}”.
            </div>
          )}

          {SUBJECT_ORDER.map((subject) => {
          const list = visible.filter((c) => c.subject === subject);
          if (!list.length) return null;
          const all = chapters.filter((c) => c.subject === subject);
          const s = stats.subjects.find((x) => x.subject === subject) || { done: 0, total: all.length };
          const isClosed = !!closedSubjects[subject] && !q;
          return (
            <SubjectFolder
              key={subject}
              subject={subject}
              done={s.done}
              total={s.total}
              open={!isClosed}
              onToggle={() => onToggleSubject(subject)}
            >
              {list.map((chapter) => (
                <ChapterCard
                  key={chapter.key}
                  chapter={chapter}
                  progress={progress}
                  completed={chapter.topics.length > 0 && chapter.topics.every((_, i) => progress[topicId(chapter.key, i)])}
                  collapsed={!openChapters[chapter.key] && !q}
                  onToggleCollapse={onToggleOpen}
                  onToggleTopic={onToggleTopic}
                  onToggleChapter={onToggleChapter}
                  searchQuery={query}
                />
              ))}
            </SubjectFolder>
          );
          })}
        </section>
        {footerSlot}
      </div>
    </PullToRefresh>
  );
}
