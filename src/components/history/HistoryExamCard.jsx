import { useState } from "react";
import { ChevronDown, Mail } from "lucide-react";
import ScoreForm from "@/components/tracker/ScoreForm";
import { CHAPTER_SEED } from "@/lib/chapterSeed";
import { chaptersForExam, missingSyllabusNote } from "@/lib/examSchedule";
import { dateOfIso, formatDate, formatTime } from "@/lib/istTime";
import { computeStats } from "@/lib/progress";
import { formatHMS } from "@/components/tracker/StudyClock";
import { cn } from "@/lib/utils";

export default function HistoryExamCard({ exam, progress, logs, sessions, score, onSaveScore }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const main = exam.kind === "main";
  const chapters = chaptersForExam(exam, CHAPTER_SEED);
  const stats = computeStats(chapters, progress);
  const keys = new Set(chapters.map((c) => c.key));
  const seconds = logs.filter((l) => keys.has(l.chapter_key) && dateOfIso(l.ended_at || l.created_date) <= exam.date).reduce((s, l) => s + (l.duration_seconds || 0), 0);
  const mine = sessions.filter((s) => s.exam_id === exam.id);
  const done = mine.filter((s) => s.status === "done").length;
  const missed = mine.filter((s) => s.status === "missed" || (s.status === "planned" && s.date < exam.date)).length;
  const note = missingSyllabusNote(exam);

  const emailReport = () => {
    const body = [
      `Qubit NEET — ${exam.name}`,
      `Exam date: ${exam.date}`,
      `Study time logged by exam day: ${formatHMS(seconds)}`,
      `Sessions completed: ${done}/${mine.length}`,
      `Missed sessions: ${missed}`,
      `Syllabus checklist: ${stats.done}/${stats.total}`,
      score ? `Score: ${score.skipped ? "Not taken" : `${score.score}/${score.max_score}`}` : "Score: not entered",
      "",
      "This report was prepared from data saved in this browser. Add a recipient and review it before sending.",
    ].join("\n");
    window.location.href = `mailto:curren04.tmp@gmail.com?subject=${encodeURIComponent(`Qubit NEET: ${exam.name} report`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <article className="rounded-lg border border-border bg-card">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-[44px] w-full select-none items-center gap-2 px-3 py-2 text-left">
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-bold text-foreground">{exam.name}</div>
          <div className="text-[14px] text-muted-foreground">{formatDate(exam.date)} · {formatTime(exam.start)}–{formatTime(exam.end)} IST</div>
        </div>
        <span className="text-[14px] text-muted-foreground">
          {score?.skipped ? "Not taken" : score ? `${score.score}/${score.max_score}` : main ? "No score yet" : ""}
        </span>
        <ChevronDown className={cn("h-4 w-4 flex-none text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-2.5 border-t border-border px-3 py-3 text-[14px] md:text-[14px]">
          <p className="select-text text-muted-foreground">{exam.syllabus}</p>
          <p className="text-[14px] text-muted-foreground">As printed in the PDF: {exam.pdfDate} · {exam.day} · {exam.pdfTime}</p>
          {note && <p className="text-[14px] text-amber-600 dark:text-amber-500">{note}</p>}
          {main && (
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {[["Checklist (now)", `${stats.done}/${stats.total}`], ["Time logged", formatHMS(seconds)], ["Sessions done", `${done}/${mine.length}`], ["Missed", String(missed)]].map(([k, v]) => (
                <div key={k} className="rounded-md border border-border bg-accent px-2 py-1.5"><b className="block text-[14px] tabular-nums text-foreground">{v}</b><span className="text-[14px] text-muted-foreground">{k}</span></div>
              ))}
            </div>
          )}
          {main && chapters.length > 0 && (
            <ul className="space-y-0.5">
              {chapters.map((c) => {
                const s = stats.byChapter[c.key];
                return <li key={c.key} className="flex justify-between gap-2 text-muted-foreground"><span className="truncate">{c.subject} · {c.title}</span><span className="tabular-nums">{s.done}/{s.total}</span></li>;
              })}
            </ul>
          )}
          <div>
            <h4 className="mb-1 font-bold text-foreground">Score</h4>
            {editing || !score ? (
              <ScoreForm exam={exam} initial={score} allowSkip={!score} onSave={onSaveScore} onCancel={score ? () => setEditing(false) : undefined} />
            ) : (
              <button type="button" onClick={() => setEditing(true)} className="min-h-[44px] select-none rounded-md border border-input bg-accent px-3 text-[14px] font-semibold md:min-h-[36px] md:text-[14px]">Edit score</button>
            )}
          </div>
          {main && (
            <button type="button" onClick={emailReport} className="inline-flex min-h-[44px] select-none items-center gap-1.5 rounded-md border border-input bg-accent px-3 text-[14px] font-semibold md:min-h-[36px] md:text-[14px]">
              <Mail className="h-3.5 w-3.5" /> Draft exam report email
            </button>
          )}
        </div>
      )}
    </article>
  );
}
