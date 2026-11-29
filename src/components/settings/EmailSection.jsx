import { useEffect, useState } from "react";
import { Mail, Save } from "lucide-react";
import { toast } from "sonner";
import { localClient } from "@/api/localClient";
import { MAIN_EXAMS } from "@/lib/examSchedule";
import { dateOfIso, todayIST } from "@/lib/istTime";

const btn = "inline-flex min-h-[44px] select-none items-center justify-center gap-1.5 rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50";

export default function EmailSection({ exportData = {} }) {
  const [recipient, setRecipient] = useState("");
  const [savedRecipient, setSavedRecipient] = useState("");
  const [prefsId, setPrefsId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    let live = true;
    localClient.entities.StudyPrefs.list({ limit: 1 }).then(({ items = [] }) => {
      const prefs = items[0];
      if (!live || !prefs) return;
      setPrefsId(prefs.id);
      const email = prefs.report_recipient_email || "";
      setRecipient(email);
      setSavedRecipient(email);
    }).catch(() => { if (live) toast.error("Could not load your saved report email."); }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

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
  const weeklyBody = [
    "NEET Pulse — weekly study summary",
    `Period: ${start} to ${today}`,
    `Study time logged: ${Math.floor(minutes / 60)} h ${minutes % 60} min`,
    `Sessions completed: ${done} of ${weekSessions.length}`,
    "",
    "Prepared from the study data saved to your NEET Pulse account.",
  ].join("\n");
  const examBody = lastExam ? [
    `NEET Pulse — ${lastExam.name} report`,
    `Exam date: ${lastExam.date}`,
    lastScore ? `Score: ${lastScore.score ?? "not entered"}/${lastScore.max_score ?? "not entered"}${lastScore.skipped ? " (not taken)" : ""}` : "Score: not entered",
    `Study time logged this week: ${Math.floor(minutes / 60)} h ${minutes % 60} min`,
    "",
    "Prepared from the study data saved to your NEET Pulse account.",
  ].join("\n") : "";
  const validRecipient = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(savedRecipient);
  const saveRecipient = async () => {
    const value = recipient.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { toast.error("Enter a valid recipient email address."); return; }
    setSaving(true);
    try {
      const patch = { report_recipient_email: value };
      const saved = prefsId
        ? await localClient.entities.StudyPrefs.update(prefsId, patch)
        : await localClient.entities.StudyPrefs.create(patch);
      setPrefsId(saved.id);
      setRecipient(value);
      setSavedRecipient(value);
      toast.success("Report recipient saved to your account.");
    } catch (error) {
      toast.error(error?.message || "Could not save the report recipient.");
    } finally { setSaving(false); }
  };
  const openDraft = (kind) => {
    if (!validRecipient) { toast.error("Save a valid recipient email first."); return; }
    const subject = kind === "weekly" ? "NEET Pulse weekly study summary" : `NEET Pulse: ${lastExam.name} report`;
    const body = kind === "weekly" ? weeklyBody : examBody;
    setPreview({ subject, body, kind });
  };
  const sendDraft = (kind) => {
    if (!validRecipient) { toast.error("Save a valid recipient email first."); return; }
    const subject = kind === "weekly" ? "NEET Pulse weekly study summary" : lastExam ? `NEET Pulse: ${lastExam.name} report` : "";
    const body = kind === "weekly" ? weeklyBody : examBody;
    if (!subject || !body) return;
    window.location.href = `mailto:${encodeURIComponent(savedRecipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    toast.success("Email draft opened. Review and send it in your email app.");
  };

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="report-recipient" className="mb-1 block text-[13px] font-semibold">Report recipient email</label>
        <input id="report-recipient" className="tool-input" type="email" autoComplete="email" placeholder="Enter the email address that should receive your reports" value={recipient} onChange={event=>setRecipient(event.target.value)} />
        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">Your recipient is stored with your signed-in NEET Pulse account. Reports open as addressed drafts in your email app; NEET Pulse never stores an email password.</p>
        <button type="button" className={btn+" mt-2"} onClick={saveRecipient} disabled={loading||saving||recipient.trim()===savedRecipient}><Save className="h-3.5 w-3.5"/>{saving?"Saving…":"Save email"}</button>
      </div>
      <div className="rounded-lg border border-border bg-background px-3 py-2 text-[13px]" role="status">{preview?"Preview ready · review below before opening the email draft.":"No reports sent yet."}</div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={()=>openDraft("weekly")} disabled={!validRecipient}><Mail className="h-3.5 w-3.5"/>Preview weekly report</button>
        <button type="button" className={btn} onClick={()=>sendDraft("weekly")} disabled={!validRecipient}><Mail className="h-3.5 w-3.5"/>Send weekly report</button>
        <button type="button" className={btn} onClick={()=>sendDraft("exam")} disabled={!validRecipient||!lastExam}><Mail className="h-3.5 w-3.5"/>Send last exam report</button>
      </div>
      {preview&&<section className="rounded-lg border border-border bg-background p-3" aria-live="polite"><h4 className="text-[13px] font-semibold">Report preview</h4><p className="mt-2 text-[12px] text-muted-foreground">To: {savedRecipient}</p><p className="mt-1 text-[12px] font-semibold">{preview.subject}</p><pre className="mt-2 whitespace-pre-wrap break-words font-sans text-[12px] leading-relaxed text-foreground">{preview.body}</pre></section>}
      <p className="text-[12px] leading-relaxed text-muted-foreground">The Send buttons open your addressed draft for final review. Automatic delivery still needs a configured mail service and scheduled workflow.</p>
    </div>
  );
}
