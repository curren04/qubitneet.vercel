import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Loader2 } from "lucide-react";
import PageShell from "@/components/tracker/PageShell";
import PanelSpinner from "@/components/tracker/PanelSpinner";
import AccountabilityStats from "./AccountabilityStats";
import DayReviewCard from "./DayReviewCard";
import MissedPanel from "./MissedPanel";
import CalendarCard from "./CalendarCard";
import PrefsForm from "./PrefsForm";
import SessionRow from "./SessionRow";
import useTracker from "@/hooks/useTracker";
import useStudyLog from "@/hooks/useStudyLog";
import useSchedule from "@/hooks/useSchedule";
import useToday from "@/hooks/useToday";
import { CHAPTER_SEED } from "@/lib/chapterSeed";
import { chaptersForExam, currentExam } from "@/lib/examSchedule";
import { formatDate } from "@/lib/istTime";
import { generatePlan } from "@/lib/planner";
import { ensureExamSchedule } from "@/lib/ensureExamSchedule";

const primary = "inline-flex min-h-[44px] select-none items-center gap-1.5 rounded-md bg-primary px-4 text-[14px] font-bold text-primary-foreground disabled:opacity-50";

export default function SchedulePage() {
  const today = useToday();
  const tracker = useTracker();
  const { logs } = useStudyLog();
  const sched = useSchedule();
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [summary, setSummary] = useState(null);
  const [pdfTests, setPdfTests] = useState([]);
  const [pdfTestsFailed, setPdfTestsFailed] = useState(false);

  useEffect(() => {
    let active = true;
    ensureExamSchedule().then((rows) => {
      if (active) setPdfTests(rows);
    }).catch(() => {
      if (active) setPdfTestsFailed(true);
    });
    return () => { active = false; };
  }, []);

  const exam = useMemo(() => {
    const row = pdfTests.filter((item) => item.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
    if (!row) return currentExam(today);
    return {
      id: row.schedule_id,
      scheduleId: row.schedule_id,
      name: row.subject.replace(/-XI$/, "").replace(/\s*\(Evening\)$/, ""),
      date: row.date,
      kind: "main",
      start: "00:00",
      end: "23:59",
      revisionLessons: row.chapters || [],
      revisionScope: row.scope,
      syllabus: (row.chapters || []).map((chapter) => chapter.title).join(", "),
      source_pdf_url: row.source_pdf_url,
    };
  }, [pdfTests, today]);

  const mine = useMemo(() => sched.sessions.filter((s) => !exam || s.exam_id === exam.id), [sched.sessions, exam]);
  const overdue = mine.filter((s) => s.status === "planned" && s.date < today);
  const upcoming = mine.filter((s) => s.date >= today);
  const days = [...new Set(upcoming.map((s) => s.date))].sort();
  const shown = showAll ? days : days.slice(0, 5);

  const generate = async () => {
    if (!exam) return;
    setBusy(true);
    const kept = sched.sessions.filter((s) => !(s.exam_id === exam.id && s.status === "planned" && s.date >= today));
    const loadByDate = {};
    kept.filter((s) => s.kind !== "buffer" && s.date >= today).forEach((s) => (loadByDate[s.date] = (loadByDate[s.date] || 0) + s.duration_min));
    const plan = generatePlan({ exam, chapters: chaptersForExam(exam, CHAPTER_SEED), progress: tracker.progress, prefs: sched.prefs, today, loadByDate });
    const ok = await sched.replacePlan(exam.id, today, plan.sessions);
    setBusy(false);
    if (ok) {
      setSummary(plan);
      toast.success(plan.sessions.length ? `Planned ${plan.sessions.filter((s) => s.kind === "study").length} sessions` : "Nothing to plan before this test");
    }
  };

  return (
    <PageShell title="Schedule" icon={CalendarDays}>
      {sched.loading || !tracker.ready ? <PanelSpinner /> : (
        <div className="space-y-3">
          {sched.failed && <p className="rounded-md border border-destructive/40 p-2 text-[14px] text-destructive" role="alert">Could not load your saved schedule. Check browser storage and refresh.</p>}
          {pdfTestsFailed && <p className="rounded-md border border-destructive/40 p-2 text-[14px] text-destructive" role="alert">Could not load the registered PDF exam schedule from Supabase. Check sync and refresh.</p>}
          <AccountabilityStats logs={logs} sessions={sched.sessions} prefs={sched.prefs} today={today} />
          <MissedPanel overdue={overdue} onReschedule={(s) => sched.reschedule(s, today, exam?.date)} onDismiss={sched.markMissed} />
          <DayReviewCard logs={logs} sessions={sched.sessions} prefs={sched.prefs} today={today} />

          <section className="rounded-lg border border-border bg-card p-3">
            <h3 className="text-[14px] font-bold text-foreground">{exam ? `Plan for ${exam.name} · ${formatDate(exam.date)}` : "Plan"}</h3>
            {!exam ? <p className="mt-1 text-[14px] text-muted-foreground">All scheduled tests have passed.</p> : (
              <>
                <p className="mt-1 text-[14px] text-muted-foreground">Built from the days left, your unfinished subtopics, study time and subject priorities. Regenerating replaces only untouched future sessions; done and missed ones stay.</p>
                {exam.source_pdf_url && <a href={exam.source_pdf_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[12px] text-muted-foreground underline">View PROJECT 21 schedule PDF</a>}
                <button type="button" disabled={busy} onClick={generate} className={`${primary} mt-2`}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} {mine.some((s) => s.status === "planned") ? "Regenerate plan" : "Generate plan"}</button>
                {summary && summary.shortfallMin > 0 && (
                  <p className="mt-2 rounded-md border border-border bg-accent px-2.5 py-2 text-[14px] text-muted-foreground">
                    Your syllabus needs about {(summary.needMin / 60).toFixed(1)} h but only {(summary.capMin / 60).toFixed(1)} h fit before the test, so sessions were shortened. Raise daily study time or accept lighter coverage.
                  </p>
                )}
              </>
            )}
          </section>

          {shown.map((date) => (
            <section key={date} aria-label={formatDate(date)}>
              <h4 className="mb-1 text-[14px] font-extrabold tracking-[0.12em] text-muted-foreground">{date === today ? "TODAY · " : ""}{formatDate(date).toUpperCase()}</h4>
              <ul className="space-y-1.5">
                {upcoming.filter((s) => s.date === date).sort((a, b) => (a.start_time || "").localeCompare(b.start_time || "")).map((s) => (
                  <SessionRow key={s.id} session={s} onUpdate={sched.updateSession} onRemove={sched.removeSession} onDone={sched.markDone} onMissed={sched.markMissed} />
                ))}
              </ul>
            </section>
          ))}
          {exam && days.length === 0 && <p className="text-[14px] text-muted-foreground">No sessions planned yet. Generate a plan to fill your days.</p>}
          {days.length > 5 && <button type="button" onClick={() => setShowAll(!showAll)} className="min-h-[44px] text-[14px] text-muted-foreground underline">{showAll ? "Show fewer days" : `Show all ${days.length} days`}</button>}

          <section className="rounded-lg border border-border bg-card p-3">
            <h3 className="mb-2 text-[14px] font-bold text-foreground">Study time, rest and buffer</h3>
            <PrefsForm key={sched.prefs.id || "default"} prefs={sched.prefs} onSave={sched.savePrefs} />
          </section>

          <CalendarCard sessions={sched.sessions} />
        </div>
      )}
    </PageShell>
  );
}

