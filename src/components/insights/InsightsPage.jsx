import { BarChart3 } from "lucide-react";
import PageShell from "@/components/tracker/PageShell";
import PanelSpinner from "@/components/tracker/PanelSpinner";
import { CompletionBars, ConsistencyStrip, Panel, PlannedActualChart, ScoreTrendChart, SubjectTimeChart } from "./InsightCharts";
import useTracker from "@/hooks/useTracker";
import useStudyLog from "@/hooks/useStudyLog";
import useSchedule from "@/hooks/useSchedule";
import useScores from "@/hooks/useScores";
import useToday from "@/hooks/useToday";
import { CHAPTER_SEED } from "@/lib/chapterSeed";
import { chaptersForExam, currentExam } from "@/lib/examSchedule";
import { computeStats } from "@/lib/progress";

export default function InsightsPage() {
  const today = useToday();
  const tracker = useTracker();
  const { logs, loading } = useStudyLog();
  const { sessions, prefs } = useSchedule();
  const { scores } = useScores();
  const exam = currentExam(today);
  const chapters = exam ? chaptersForExam(exam, CHAPTER_SEED) : CHAPTER_SEED;
  const stats = computeStats(chapters, tracker.progress);

  return (
    <PageShell title="Insights" icon={BarChart3}>
      {!tracker.ready || loading ? <PanelSpinner /> : (
        <div className="grid gap-3 md:grid-cols-2">
          <Panel title="Planned vs actual (14 days)" note="Planned comes from your schedule; actual only from timer and manual log entries."><PlannedActualChart logs={logs} sessions={sessions} today={today} /></Panel>
          <Panel title="Time by subject" note="All logged study time."><SubjectTimeChart logs={logs} /></Panel>
          <Panel title={`Chapter completion${exam ? ` · ${exam.name}` : ""}`} note="Checklist subtopics ticked for the current test."><CompletionBars stats={stats} /></Panel>
          <Panel title="Consistency (28 days)" note="Dark green: goal met. Light green: studied. Grey: no time logged."><ConsistencyStrip logs={logs} today={today} goal={prefs.daily_goal_minutes} /></Panel>
          <div className="md:col-span-2"><Panel title="NEET mock marks" note="Scores shown out of 720."><ScoreTrendChart scores={scores} /></Panel></div>
        </div>
      )}
    </PageShell>
  );
}