import { History as HistoryIcon } from "lucide-react";
import PageShell from "@/components/tracker/PageShell";
import PanelSpinner from "@/components/tracker/PanelSpinner";
import HistoryExamCard from "./HistoryExamCard";
import ScoreInsights from "./ScoreInsights";
import useTracker from "@/hooks/useTracker";
import useStudyLog from "@/hooks/useStudyLog";
import useSchedule from "@/hooks/useSchedule";
import useScores from "@/hooks/useScores";
import useToday from "@/hooks/useToday";
import { pastExams } from "@/lib/examSchedule";

export default function HistoryPage() {
  const today = useToday();
  const tracker = useTracker();
  const { logs } = useStudyLog();
  const { sessions } = useSchedule();
  const scoresApi = useScores();
  const past = pastExams(today);

  return (
    <PageShell title="Past tests" icon={HistoryIcon}>
      {!tracker.ready || scoresApi.loading ? (
        <PanelSpinner />
      ) : (
        <div className="space-y-4">
          <section className="space-y-2" aria-label="Past tests">
            {past.length === 0 && (
              <div className="rounded-lg border border-border bg-card p-4 text-[14px] text-muted-foreground">No past tests yet.</div>
            )}
            {past.map((exam) => (
              <HistoryExamCard
                key={exam.id}
                exam={exam}
                progress={tracker.progress}
                logs={logs}
                sessions={sessions}
                score={scoresApi.byExam[exam.id]}
                onSaveScore={scoresApi.save}
              />
            ))}
          </section>
          <ScoreInsights scores={scoresApi.scores} save={scoresApi.save} remove={scoresApi.remove} />
        </div>
      )}
    </PageShell>
  );
}