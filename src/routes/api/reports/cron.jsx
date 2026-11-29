import { createFileRoute } from "@tanstack/react-router";
import { MAIN_EXAMS } from "@/lib/examSchedule";
import { dateOfIso, todayIST } from "@/lib/istTime";

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
});

function previousDate(date) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() - 1);
  return value.toISOString().slice(0, 10);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function makeWeeklyReport(payload, today) {
  const logs = Array.isArray(payload.StudyLog) ? payload.StudyLog : [];
  const sessions = Array.isArray(payload.StudySession) ? payload.StudySession : [];
  const startDate = new Date(`${today}T00:00:00.000Z`);
  startDate.setUTCDate(startDate.getUTCDate() - 6);
  const start = startDate.toISOString().slice(0, 10);
  const weekLogs = logs.filter((log) => {
    const value = log.ended_at || log.created_date;
    if (!value) return false;
    const date = dateOfIso(value);
    return date >= start && date <= today;
  });
  const weekSessions = sessions.filter((session) => session.date >= start && session.date <= today);
  const seconds = weekLogs.reduce((total, log) => total + Math.max(0, Number(log.duration_seconds) || 0), 0);
  const completed = weekSessions.filter((session) => session.status === "done").length;
  const subjectLines = [
    `Period: ${start} to ${today}`,
    `Study time logged: ${Math.floor(seconds / 3600)} h ${Math.floor((seconds % 3600) / 60)} min`,
    `Planned sessions completed: ${completed} of ${weekSessions.length}`,
  ];
  return {
    subject: "NEET Pulse weekly study summary",
    text: ["NEET Pulse — weekly study summary", ...subjectLines, "", "Prepared from the study data saved to your NEET Pulse account."].join("\n"),
  };
}

function makeExamReport(payload, exam) {
  const scores = Array.isArray(payload.ExamScore) ? payload.ExamScore : [];
  const score = scores.find((item) => item.exam_id === exam.id);
  const lines = [
    `Exam: ${exam.name}`,
    `Exam date: ${exam.date}`,
    score ? `Score: ${score.score ?? "not entered"}/${score.max_score ?? "not entered"}${score.skipped ? " (not taken)" : ""}` : "Score: not entered",
    "",
    "Prepared from the study data saved to your NEET Pulse account.",
  ];
  return { subject: `NEET Pulse: ${exam.name} report`, text: lines.join("\n") };
}

async function sendReport({ webhookUrl, webhookSecret, to, report, idempotencyKey }) {
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret: webhookSecret,
      idempotencyKey,
      to,
      subject: report.subject,
      text: report.text,
      html: `<main style="font-family:Arial,sans-serif;line-height:1.6;color:#161616"><h1>${escapeHtml(report.subject)}</h1><pre style="white-space:pre-wrap;font:inherit">${escapeHtml(report.text)}</pre><p style="color:#666">NEET Pulse · Your progress. Your pace. Your data.</p></main>`,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok !== true) {
    throw new Error(`Gmail sender returned ${response.status}: ${String(result.error || "send_failed")}`);
  }
}

async function alreadySent({ url, serviceKey, userId, reportKey }) {
  const query = new URLSearchParams({ select: "report_key", user_id: `eq.${userId}`, report_key: `eq.${reportKey}`, limit: "1" });
  const response = await fetch(`${url}/rest/v1/neet_pulse_email_deliveries?${query}`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  if (!response.ok) throw new Error("Could not check report delivery history.");
  return (await response.json()).length > 0;
}

async function recordSent({ url, serviceKey, userId, reportKey, recipient }) {
  const response = await fetch(`${url}/rest/v1/neet_pulse_email_deliveries`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify({ user_id: userId, report_key: reportKey, recipient }),
  });
  if (!response.ok) throw new Error("Email was sent, but delivery history could not be saved.");
}

export const Route = createFileRoute("/api/reports/cron")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cronSecret = process.env.CRON_SECRET;
        if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
          return json({ error: "Unauthorized" }, 401);
        }
        const gmailWebhookUrl = process.env.GMAIL_REPORTS_WEBHOOK_URL;
        const gmailWebhookSecret = process.env.GMAIL_REPORTS_WEBHOOK_SECRET;
        const supabaseUrl = process.env.VITE_SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!gmailWebhookUrl || !gmailWebhookSecret || !supabaseUrl || !serviceKey) {
          return json({ configured: false, skipped: "gmail_sender_not_configured" });
        }

        const today = todayIST();
        const monday = new Date(`${today}T00:00:00.000Z`).getUTCDay() === 1;
        const examYesterday = MAIN_EXAMS.find((exam) => exam.date === previousDate(today));
        const rowsResponse = await fetch(`${supabaseUrl}/rest/v1/neet_pulse_user_data?select=user_id,payload&order=user_id.asc`, {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            Range: "0-999",
          },
        });
        if (!rowsResponse.ok) return json({ error: "Could not read account report settings." }, 502);
        const rows = await rowsResponse.json();
        let sent = 0;
        let skipped = 0;
        const failures = [];

        for (const row of rows) {
          const payload = row.payload && typeof row.payload === "object" ? row.payload : {};
          const prefs = (Array.isArray(payload.StudyPrefs) ? payload.StudyPrefs : [])[0] || {};
          const recipient = String(prefs.report_recipient_email || "").trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) { skipped += 1; continue; }

          const jobs = [];
          if (monday && prefs.weekly_report_enabled === true) {
            const reportKey = `weekly:${today}`;
            jobs.push({ reportKey, report: makeWeeklyReport(payload, today) });
          }
          if (examYesterday && prefs.post_exam_report_enabled === true) {
            const reportKey = `exam:${examYesterday.id}`;
            jobs.push({ reportKey, report: makeExamReport(payload, examYesterday) });
          }

          for (const job of jobs) {
            try {
              if (await alreadySent({ url: supabaseUrl, serviceKey, userId: row.user_id, reportKey: job.reportKey })) {
                skipped += 1;
                continue;
              }
              await sendReport({
                webhookUrl: gmailWebhookUrl,
                webhookSecret: gmailWebhookSecret,
                to: recipient,
                report: job.report,
                idempotencyKey: `neet-pulse-${row.user_id}-${job.reportKey}`,
              });
              await recordSent({ url: supabaseUrl, serviceKey, userId: row.user_id, reportKey: job.reportKey, recipient });
              sent += 1;
            } catch (error) {
              failures.push({ reportKey: job.reportKey, message: String(error?.message || "Send failed").slice(0, 300) });
            }
          }
        }

        return json({ sent, skipped, failures });
      },
    },
  },
});
