import { useEffect, useState } from "react";
import useCountdowns from "@/hooks/useCountdowns";
import { countdownParts, istToMs } from "@/lib/istTime";
import { mergeCountdowns } from "@/lib/countdownDefaults";

const SHORT_LABELS = {
  neet: "NEET",
  jee_main: "JEE Mains S1",
  iat: "IAT",
  nest: "NEST",
};

function CountdownCard({ item, now }) {
  const dated = item.status !== "awaiting" && item.date;
  const parts = dated ? countdownParts(istToMs(item.date, item.time || "00:00"), now) : null;
  const count = !parts ? "—" : parts.done ? "Today" : `${parts.days}d`;
  const tentative = item.status === "tentative";

  return (
    <div
      title={`${item.label}: ${parts ? count + (parts.done ? "" : " left") : "date pending"}${tentative ? " · tentative date" : ""}`}
      className="countdown-card flex h-[56px] min-w-0 flex-col items-start justify-center gap-1 rounded-lg border border-[#353535] bg-[#050505] px-2"
    >
      <span className="countdown-label flex min-w-0 items-center gap-1 truncate text-[11px] font-semibold leading-tight text-[#e3e1da]">
        {SHORT_LABELS[item.key] || item.label}
        {tentative && <span className="countdown-tentative rounded-full border border-[#353535] px-1.5 text-[9px] font-bold uppercase text-[#e3e1da]" aria-label="Tentative">Tentative</span>}
      </span>
      <span className="countdown-count whitespace-nowrap text-[16px] font-extrabold leading-tight tabular-nums text-foreground">
        {count === "—" ? count : count === "Today" ? count : count.replace("d", " days")}
      </span>
    </div>
  );
}

export default function ExamCountdowns() {
  const { countdowns } = useCountdowns();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const ordered = mergeCountdowns(countdowns);

  return (
    <section className="mb-3 countdown-strip" aria-label="Exam countdowns">
      <div className="mb-2 flex items-center gap-2">
        <span className="h-3.5 border-l-2 border-[#e3e1da]" />
        <h2 className="text-[14px] font-extrabold tracking-[0.15em] text-foreground">UPCOMING TESTS</h2>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {ordered.map((item) => <CountdownCard key={item.key} item={item} now={now} />)}
      </div>
    </section>
  );
}

