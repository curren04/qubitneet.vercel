import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import useTracker from "@/hooks/useTracker";
import { getLastSyncTimestamp } from "@/api/localClient";
import useStudyLog from "@/hooks/useStudyLog";
import useSchedule from "@/hooks/useSchedule";
import useScores from "@/hooks/useScores";
import useToday from "@/hooks/useToday";
import useCountdowns from "@/hooks/useCountdowns";
import ChapterSidebar from "./ChapterSidebar";
import TopicPanel from "./TopicPanel";
import MobileBar from "./MobileBar";
import SideLinks from "./SideLinks";
import OnboardingOverlay from "./OnboardingOverlay";
import ExamHeader from "./ExamHeader";
import CurrentExamCard from "./CurrentExamCard";
import ExamCountdowns from "./ExamCountdowns";
import PendingScores from "./PendingScores";
import PanelSpinner from "./PanelSpinner";
import SettingsButton from "./SettingsButton";
import PrintBundle from "./PrintBundle";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { EXAMS, chaptersForExam, currentExam } from "@/lib/examSchedule";
import { dateOfIso, formatDate } from "@/lib/istTime";
import { computeStats } from "@/lib/progress";
import { SUBJECT_ORDER } from "@/lib/chapterSeed";

const StudyClock = lazy(() => import("./StudyClock"));
const ProgressPanel = lazy(() => import("./ProgressPanel"));
const DailyChart = lazy(() => import("./DailyChart"));

const ONBOARD_KEY = "neet.onboarded.v1";

export default function Tracker() {
  const tracker = useTracker();
  const { chapters, progress } = tracker;
  const today = useToday();
  const scores = useScores();
  const schedule = useSchedule();
  const studyLog = useStudyLog();
  const { countdowns } = useCountdowns();
  const [activeKey, setActiveKey] = useState(null);
  const [query, setQuery] = useState("");
  const [openChapters, setOpenChapters] = useState({});
  const [closedSubjects, setClosedSubjects] = useState(() => Object.fromEntries(SUBJECT_ORDER.map((subject) => [subject, true])));
  const [mobilePanel, setMobilePanel] = useState(null);
  const [onboarded, setOnboarded] = useState(() => {
    try {
      return typeof window !== "undefined" && !!window.localStorage.getItem(ONBOARD_KEY);
    } catch {
      return true;
    }
  });
  const touch = useRef({ x: 0, y: 0 });
  const [lastSync, setLastSync] = useState(() => getLastSyncTimestamp());
  useEffect(() => {
    const update = (event) => setLastSync(event?.detail || getLastSyncTimestamp());
    window.addEventListener("neet-pulse:sync", update);
    return () => window.removeEventListener("neet-pulse:sync", update);
  }, []);
  const lastSyncLabel = lastSync ? new Date(lastSync).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }) : "Not synced yet";

  const exam = useMemo(() => currentExam(today), [today]);
  const examChapters = useMemo(() => (exam ? chaptersForExam(exam, chapters) : chapters), [exam, chapters]);
  // Progress totals describe the whole syllabus and must not jump when the
  // user changes the selected exam's chapter subset.
  const stats = useMemo(() => computeStats(chapters, progress), [chapters, progress]);
  const todayStudyTotal = useMemo(() => studyLog.logs.reduce((sum, log) => {
    const stamp = log.ended_at || log.created_date;
    return stamp && dateOfIso(stamp) === today ? sum + (log.duration_seconds || 0) : sum;
  }, 0), [studyLog.logs, today]);
  const active = activeKey && examChapters.some((c) => c.key === activeKey) ? activeKey : examChapters[0]?.key;
  const activeChapter = examChapters.find((c) => c.key === active) || examChapters[0];

  // A new test gets a fresh, collapsed view. Saved chapter progress is untouched.
  useEffect(() => {
    setOpenChapters({});
    setClosedSubjects(Object.fromEntries(SUBJECT_ORDER.map((subject) => [subject, true])));
    setActiveKey(null);
  }, [exam?.id]);

  const exportData = useMemo(() => ({
    exams: EXAMS,
    logs: studyLog.logs,
    sessions: schedule.sessions,
    scores: scores.scores,
    countdowns,
  }), [studyLog.logs, schedule.sessions, scores.scores, countdowns]);

  const selectChapter = (key) => {
    setActiveKey(key);
    setOpenChapters((current) => ({ ...current, [key]: true }));
    setMobilePanel(null);
    setTimeout(() => {
      document.getElementById(`chapter-${key}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const expandAll = () => {
    setOpenChapters(Object.fromEntries(examChapters.map((c) => [c.key, true])));
    setClosedSubjects({});
  };
  const collapseAll = () => {
    setOpenChapters({});
    setClosedSubjects(Object.fromEntries(SUBJECT_ORDER.map((subject) => [subject, true])));
  };

  const dismissOnboarding = () => {
    try { window.localStorage.setItem(ONBOARD_KEY, "1"); } catch { /* ignore */ }
    setOnboarded(true);
  };

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (typeof window === "undefined" || window.innerWidth >= 768) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    if (Math.abs(dx) < 60 || Math.abs(dy) > 30) return;
    if (dx > 0 && touch.current.x < 28) setMobilePanel("nav");
    else if (dx < 0 && touch.current.x > window.innerWidth - 28) setMobilePanel("progress");
  };

  if (!tracker.ready) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background text-muted-foreground">
        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-border border-t-[#e3e1da]" />
      </div>
    );
  }

  const dashboard = (
    <>
      <div className="flex items-center justify-between gap-2 px-1 pb-1">
        <span className="right-rail-heading">STUDY DASHBOARD</span>
        <span className="right-rail-sync">SYNCED</span>
      </div>
      <Suspense fallback={<PanelSpinner />}>
        <StudyClock
          chapter={activeChapter}
          chapterTotal={activeChapter ? studyLog.totals.byChapter[activeChapter.key] : 0}
          todayTotal={todayStudyTotal}
          examTotal={studyLog.totals.overall || 0}
          onLogSession={studyLog.logSession}
        />
        <ProgressPanel chapters={chapters} stats={stats} />
        <DailyChart logs={studyLog.logs} sessions={schedule.sessions} today={today} />
      </Suspense>
      <SettingsButton tracker={tracker} exportData={exportData} />
    </>
  );

  const sidebar = (className) => (
    <ChapterSidebar
      chapters={examChapters}
      stats={stats}
      activeKey={active}
      onSelect={selectChapter}
      query={query}
      onQuery={setQuery}
      onExpandAll={expandAll}
      onCollapseAll={collapseAll}
      className={className}
      title={exam ? exam.name : "NEET Pulse"}
      subtitle={exam ? formatDate(exam.date) : "All chapters"}
      footer={<SideLinks />}
    />
  );

  return (
    <>
      <div className="no-print print-root h-dvh overflow-hidden bg-background text-foreground">
        <div className="grid h-full grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)_280px] lg:grid-cols-[272px_minmax(0,1fr)_300px] xl:grid-cols-[272px_minmax(0,1fr)_340px]">
          {sidebar("no-print hidden border-r md:flex")}

          <div className="flex h-full min-h-0 flex-col" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <MobileBar
              percent={stats.percent}
              onOpenChapters={() => setMobilePanel("nav")}
              onOpenProgress={() => setMobilePanel("progress")}
            />
            <TopicPanel
              chapters={examChapters}
              progress={progress}
              stats={stats}
              query={query}
              onToggleTopic={tracker.toggleTopic}
              onToggleChapter={tracker.toggleChapter}
              openChapters={openChapters}
              onToggleOpen={(key) => setOpenChapters((c) => ({ ...c, [key]: !c[key] }))}
              closedSubjects={closedSubjects}
              onToggleSubject={(subject) => setClosedSubjects((c) => ({ ...c, [subject]: !c[subject] }))}
              onRefresh={() => { tracker.refresh(); scores.reload?.(); }}
              className="print-scroll thin-scroll min-h-0 flex-1 overflow-y-auto px-3.5 pb-24 pt-3 lg:px-5"
              footerSlot={
                <footer className="mt-6 border-t border-[#252525] px-1 pb-4 pt-4 text-[12px] leading-relaxed text-[#c5c5c5]">
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                    <div>
                      <div className="font-extrabold tracking-[.14em] text-[#d8b969]">NEET PULSE</div>
                      <p className="mt-1">Created by Sujay · A focused workspace for exam preparation.</p>
                      <a className="mt-2 inline-block text-[#e8d49a] underline-offset-2 hover:underline" href="mailto:xcyberriderx@gmail.com">Contact the creator</a>
                    </div>
                    <div className="sm:text-right">
                      <p>Cloud sync available</p>
                      <p className="mt-1">Last sync · {lastSyncLabel}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-[#252525] pt-3 text-[11px]">
                    <p>© 2026 NEET Pulse · Project ref. NEETPULSE-2027</p>
                    <p>Your progress. Your pace. Your data.</p>
                  </div>
                </footer>
              }
              headerSlot={
                <>
                  <ExamHeader onSync={async () => { await tracker.refresh(); await scores.reload?.(); }} />
                  <ExamCountdowns />
                  <CurrentExamCard exam={exam} today={today} />
                  <PendingScores today={today} byExam={scores.byExam} loading={scores.loading} onSave={scores.save} />
                </>
              }
            />
          </div>

          <div className="no-print right-rail thin-scroll hidden flex-col gap-1.5 overflow-y-auto border-l border-border bg-background p-3 md:flex">
            {dashboard}
          </div>
        </div>

        <Sheet open={mobilePanel === "nav"} onOpenChange={(open) => setMobilePanel(open ? "nav" : null)}>
          <SheetContent side="left" className="safe-bottom w-[86vw] max-w-[320px] border-border bg-background p-0">
            <SheetTitle className="sr-only">Chapters</SheetTitle>
            {sidebar("h-full")}
          </SheetContent>
        </Sheet>

        <Sheet open={mobilePanel === "progress"} onOpenChange={(open) => setMobilePanel(open ? "progress" : null)}>
          <SheetContent side="right" className="safe-bottom thin-scroll w-[86vw] max-w-[320px] overflow-y-auto border-border bg-background p-3">
            <SheetTitle className="sr-only">Progress</SheetTitle>
            <div className="flex min-h-full flex-col gap-3">{dashboard}</div>
          </SheetContent>
        </Sheet>
      </div>

      <PrintBundle
        chapters={chapters}
        progress={progress}
        exams={EXAMS}
        exam={exam}
        countdowns={countdowns}
        logs={studyLog.logs}
        sessions={schedule.sessions}
        scores={scores.scores}
        stats={stats}
      />

      {!onboarded && <OnboardingOverlay onUnderstand={dismissOnboarding} />}
    </>
  );
}

