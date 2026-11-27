import { Search } from "lucide-react";
import ChapterCard from "./ChapterCard";
import SubjectFolder from "./SubjectFolder";
import PullToRefresh from "./PullToRefresh";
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
}) {
  const q = query.trim().toLowerCase();
  const visible = chapters.filter((c) => !q || c.title.toLowerCase().includes(q) || c.topics.some((t) => t.toLowerCase().includes(q)));

  return (
    <PullToRefresh className={className} onRefresh={onRefresh}>
      <div className="mx-auto max-w-[980px]">
        {headerSlot}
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
      </div>
    </PullToRefresh>
  );
}
