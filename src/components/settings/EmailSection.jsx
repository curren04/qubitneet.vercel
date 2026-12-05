import { Mail } from "lucide-react";
import { MAIN_EXAMS } from "@/lib/examSchedule";
import { dateOfIso, todayIST } from "@/lib/istTime";

const btn = "inline-flex min-h-[44px] select-none items-center justify-center gap-1.5 rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted";

function draftEmail(subject, body) {
  window.location.href = `mailto:curren04.tmp@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function EmailSection({ exportData = {} }) {
  const today = todayIST();
  const weekStart = new Date(`${today}T00:00:00Z`);
  weekStart.setUTCDate(weekStart.getUTCDate() - 6);
  const start = weekStart.toISOString().slice(0, 10);
  const logs = exportData.logs || [];
  const sessions = exportData.sessions || [];
  const scores = exportData.scores || [];
  const weekLogs = logs.filter((log) => {
    const date = log.ended_at || log.created_date;
    if (!date) return false;
    const studyDate = dateOfIso(date);
    return studyDate >= start && studyDate <= today;
  });
  const minutes = Math.round(weekLogs.reduce((sum, log) => sum + (log.duration_seconds || 0), 0) / 60);
  const weekSessions = sessions.filter((session) => session.date >= start && session.date <= today);
  const done = weekSessions.filter((session) => session.status === "done").length;
  const lastExam = [...MAIN_EXAMS].reverse().find((exam) => exam.date < today);
  const lastScore = lastExam && scores.find((score) => score.exam_id === lastExam.id);

  const draftWeekly = () => {
    const body = [
      "Qubit NEET — weekly study summary",
      `Period: ${start} to ${today}`,
      `Study time logged: ${Math.floor(minutes / 60)} h ${minutes % 60} min`,
      `Sessions completed: ${done} of ${weekSessions.length}`,
      "",
      "This summary was prepared from data saved in this browser. Add a recipient and review it before sending.",
    ].join("\n");
    draftEmail("Qubit NEET weekly study summary", body);
  };

  const draftExam = () => {
    const body = [
      `Qubit NEET — ${lastExam.name} report`,
      `Exam date: ${lastExam.date}`,
      lastScore ? `Score: ${lastScore.score ?? "not entered"}/${lastScore.max_score ?? "not entered"}${lastScore.skipped ? " (not taken)" : ""}` : "Score: not entered",
      `Study time logged this week: ${Math.floor(minutes / 60)} h ${minutes % 60} min`,
      "",
      "This summary was prepared from data saved in this browser. Add a recipient and review it before sending.",
    ].join("\n");
    draftEmail(`Qubit NEET: ${lastExam.name} report`, body);
  };

  return (
    <div className="space-y-2">
      <p className="text-[14px] text-muted-foreground">
        Reports are prepared from this browser's local data and opened in your email app. NEET Pulse does not connect to or send through an email account.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={draftWeekly}>
          <Mail className="h-3.5 w-3.5" /> Draft weekly email
        </button>
        {lastExam && (
          <button type="button" className={btn} onClick={draftExam}>
            <Mail className="h-3.5 w-3.5" /> Draft exam email
          </button>
        )}
      </div>
    </div>
  );
}
