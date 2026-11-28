import { CalendarDays, Download } from "lucide-react";

const btn = "inline-flex min-h-[44px] select-none items-center gap-1.5 rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted disabled:opacity-50";

function escapeIcs(value) {
  return String(value || "").replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,").replaceAll("\n", "\\n");
}

function icsTime(date, time) {
  const localTime = /^\d{2}:\d{2}$/.test(time || "") ? time : "09:00";
  return new Date(`${date}T${localTime}:00+05:30`).toISOString().replaceAll(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export default function CalendarCard({ sessions = [] }) {
  const planned = sessions.filter((session) => session.status === "planned" && session.date);

  const download = () => {
    const now = new Date().toISOString().replaceAll(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const events = planned.map((session) => {
      const start = icsTime(session.date, session.start_time);
      const endDate = new Date(new Date(`${session.date}T${/^\d{2}:\d{2}$/.test(session.start_time || "") ? session.start_time : "09:00"}:00+05:30`).getTime() + Math.max(1, session.duration_min || 30) * 60000);
      const end = endDate.toISOString().replaceAll(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
      return [
        "BEGIN:VEVENT",
        `UID:${escapeIcs(session.id)}@neetpulse.local`,
        `DTSTAMP:${now}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        `SUMMARY:${escapeIcs(session.title || "NEET Pulse study session")}`,
        `DESCRIPTION:${escapeIcs([session.subject, session.chapter_key, session.priority && `Priority: ${session.priority}`].filter(Boolean).join(" · "))}`,
        "END:VEVENT",
      ].join("\r\n");
    });
    const content = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NEET Pulse//Local Calendar//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "NEET_Pulse_Study_Schedule.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <section className="rounded-lg border border-border bg-card p-3" aria-label="Calendar export">
      <h3 className="flex items-center gap-2 text-[14px] font-bold text-foreground">
        <CalendarDays className="h-4 w-4 text-[#d9b661]" /> Calendar
      </h3>
      <p className="mt-1 text-[14px] text-muted-foreground">
        Export planned sessions saved in this browser. Add the calendar file to your calendar app; NEET Pulse does not connect to or sync an account.
      </p>
      <button type="button" className={`${btn} mt-2`} disabled={!planned.length} onClick={download}>
        <Download className="h-3.5 w-3.5" /> Download {planned.length} planned session{planned.length === 1 ? "" : "s"}
      </button>
    </section>
  );
}

