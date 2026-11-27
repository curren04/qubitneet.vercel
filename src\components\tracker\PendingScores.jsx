import { useState } from "react";
import { Check, X } from "lucide-react";
import { MAIN_EXAMS } from "@/lib/examSchedule";

const MAX_MARKS = 720;

export default function PendingScores({ today, byExam, loading, onSave }) {
  const [values, setValues] = useState({});
  const [dismissed, setDismissed] = useState([]);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  if (loading) return null;
  const pending = MAIN_EXAMS
    .filter((exam) => exam.date < today && !byExam[exam.id] && !dismissed.includes(exam.id))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2);

  if (!pending.length) return null;

  const save = async (exam) => {
    const score = Number(values[exam.id]);
    if (values[exam.id] === "" || !Number.isFinite(score) || score < 0 || score > MAX_MARKS) {
      setError("Enter marks from 0 to 720.");
      return;
    }
    setError("");
    setBusy(exam.id);
    const ok = await onSave({
      exam_id: exam.id,
      kind: "neet",
      label: exam.name,
      taken_on: exam.date,
      score,
      max_score: MAX_MARKS,
      skipped: false,
    });
    setBusy(null);
    if (ok) setDismissed((old) => [...old, exam.id]);
  };

  return (
    <div className="mb-2 space-y-1.5" aria-label="Pending scores">
      {pending.map((exam) => (
        <div key={exam.id} className="flex min-h-[44px] items-center gap-2 rounded-md border border-border bg-card px-2 py-1">
          <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-foreground">{exam.name}</span>
          <input
            aria-label={`${exam.name} marks out of 720`}
            type="number"
            min="0"
            max={MAX_MARKS}
            inputMode="numeric"
            placeholder="Marks"
            value={values[exam.id] ?? ""}
            onChange={(e) => setValues((old) => ({ ...old, [exam.id]: e.target.value }))}
            className="h-10 w-[76px] rounded-md border border-input bg-background px-2 text-[14px] text-foreground"
          />
          <button type="button" aria-label={`Save ${exam.name} score`} disabled={busy === exam.id} onClick={() => save(exam)} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-input text-muted-foreground disabled:opacity-50">
            <Check className="h-4 w-4" />
          </button>
          <button type="button" aria-label={`Close ${exam.name} score prompt`} onClick={() => setDismissed((old) => [...old, exam.id])} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded text-muted-foreground hover:bg-accent">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      {error && <p className="text-[14px] text-[#e6a0a0]" role="alert">{error}</p>}
    </div>
  );
}