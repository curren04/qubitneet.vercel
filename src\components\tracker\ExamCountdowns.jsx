import { useEffect, useState } from "react";
import useCountdowns from "@/hooks/useCountdowns";
import { countdownParts, istToMs } from "@/lib/istTime";
import { mergeCountdowns } from "@/lib/countdownDefaults";

const SHORT_LABELS = {
  neet: "NEET",
  jee_main: "JEE",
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
      className="flex h-[48px] min-w-0 flex-col items-start justify-center gap-0.5 rounded-md border border-border bg-card px-2"
    >
      <span className="flex min-w-0 items-center gap-1 truncate text-[14px] font-semibold leading-tight text-muted-foreground">
        {SHORT_LABELS[item.key] || item.label}
        {tentative && <span className="text-[14px] font-bold text-[#b99d73]" aria-label="Tentative">T</span>}
      </span>
      <span className="whitespace-nowrap text-[14px] font-bold leading-tight tabular-nums text-foreground">
        {count}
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
    <section className="mb-2" aria-label="Exam countdowns">
      <div className="grid grid-cols-4 gap-1.5">
        {ordered.map((item) => <CountdownCard key={item.key} item={item} now={now} />)}
      </div>
    </section>
  );
}
