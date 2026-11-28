import { daysBetween } from "@/lib/istTime";

export default function CurrentExamCard({ exam, today }) {
  if (!exam) return null;
  const days = daysBetween(today, exam.date);
  const label = days <= 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"} to go`;

  return (
    <div className="mb-3 flex min-h-[48px] items-center justify-between gap-3 rounded-lg border border-border/80 bg-[#080808] px-3 py-2">
      <h2 className="min-w-0 truncate text-[15px] font-bold text-foreground">{exam.name}</h2>
      <span className="flex-none rounded-full border border-[#5a4930] bg-[#0a0907] px-3 py-1 text-[12px] font-semibold tabular-nums text-[#c9b58f]">{label}</span>
    </div>
  );
}

