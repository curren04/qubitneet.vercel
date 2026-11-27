import { daysBetween } from "@/lib/istTime";

export default function ExamHeader({ exam, today }) {
  const days = exam ? daysBetween(today, exam.date) : null;
  return (
    <div className="mb-2 flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2">
      <h2 className="min-w-0 truncate text-[16px] font-bold text-foreground">
        {exam?.name || "NEET Pulse"}
      </h2>
      <span className="flex-none rounded-full border border-border px-2 py-1 text-[14px] font-semibold tabular-nums text-muted-foreground">
        {days === null ? "No upcoming test" : days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"} to go`}
      </span>
    </div>
  );
}