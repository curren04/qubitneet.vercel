import { Search } from "lucide-react";
import PullToRefresh from "./PullToRefresh";
import RevisionChecklist from "./RevisionChecklist";

export default function TopicPanel({
  stats,
  query,
  closedSubjects,
  onToggleSubject,
  headerSlot,
  onRefresh,
  className,
  footerSlot,
}) {
  return (
    <PullToRefresh className={className} onRefresh={onRefresh}>
      <div className="mx-auto max-w-[980px]">
        {headerSlot}
        <section className="mb-4" aria-labelledby="preparation-checklist-heading">
          <header className="mb-3 mt-4 flex items-end justify-between gap-2 border-b border-border/70 pb-2">
            <div className="min-w-0">
              <h2 id="preparation-checklist-heading" className="gold-metallic text-[15px] font-extrabold tracking-[0.08em]">YOUR PREPARATION CHECKLIST</h2>
              <p className="mt-1 text-[13px] leading-snug text-muted-foreground">The next exam is shown in its subject folder. Open it to see only the chapters in that portion.</p>
            </div>
            <span className="gold-metallic flex-none pb-0.5 text-[11px] font-semibold">NEXT EXAM</span>
          </header>

          <RevisionChecklist query={query} closedSubjects={closedSubjects} onToggleSubject={onToggleSubject} />

          <div className="mt-2 flex items-center gap-2 text-[14px] text-muted-foreground">
            <Search className="h-3 w-3" />
            {stats.done} of {stats.total} ticked
          </div>
        </section>
        {footerSlot}
      </div>
    </PullToRefresh>
  );
}
