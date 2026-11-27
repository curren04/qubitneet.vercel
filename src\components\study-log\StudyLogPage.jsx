import { ClipboardList } from "lucide-react";
import PageShell from "@/components/tracker/PageShell";
import PanelSpinner from "@/components/tracker/PanelSpinner";
import StudyLogPanel from "@/components/tracker/StudyLogPanel";
import DailyChart from "@/components/tracker/DailyChart";
import useStudyLog from "@/hooks/useStudyLog";
import useSchedule from "@/hooks/useSchedule";
import useToday from "@/hooks/useToday";

export default function StudyLogPage() {
  const today = useToday();
  const studyLog = useStudyLog();
  const schedule = useSchedule();

  return (
    <PageShell title="Study Log" icon={ClipboardList}>
      {studyLog.loading || schedule.loading ? (
        <PanelSpinner />
      ) : (
        <div className="space-y-3">
          <DailyChart logs={studyLog.logs} sessions={schedule.sessions} today={today} />
          <StudyLogPanel logs={studyLog.logs} totals={studyLog.totals} onDelete={studyLog.deleteLog} />
        </div>
      )}
    </PageShell>
  );
}
