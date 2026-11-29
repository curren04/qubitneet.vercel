import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
      <AnimatePresence initial={false} mode="popLayout">
      {pending.map((exam) => (
        <motion.div
          key={exam.id}
          layout
          initial={{ opacity: 0, height: 0, y: -8, scale: 0.985 }}
          animate={{ opacity: 1, height: "auto", y: 0, scale: 1 }}
          exit={{ opacity: 0, height: 0, y: -5, scale: 0.985, marginBottom: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="pending-score-row flex min-h-[36px] items-center gap-1 rounded-md px-1.5 py-0.5"
        >
          <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-foreground">{exam.name}</span>
          <input
            aria-label={`${exam.name} marks out of 720`}
            type="number"
            min="0"
            max={MAX_MARKS}
            inputMode="numeric"
            placeholder="Marks"
            value={values[exam.id] ?? ""}
            onChange={(e) => setValues((old) => ({ ...old, [exam.id]: e.target.value }))}
            className="h-8 w-[64px] rounded-md border border-input bg-background px-1.5 text-[12px] text-foreground"
          />
          <button type="button" aria-label={`Save ${exam.name} score`} disabled={busy === exam.id} onClick={() => save(exam)} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#3d3d3b] text-[#e3e1da] disabled:opacity-50">
            <Check className="h-3.5 w-3.5" />
          </button>
          <button type="button" aria-label={`Close ${exam.name} score prompt`} onClick={() => setDismissed((old) => [...old, exam.id])} className="inline-flex h-8 w-7 items-center justify-center rounded text-muted-foreground hover:text-foreground">
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      ))}
      </AnimatePresence>
      {error && <p className="text-[14px] text-[#e6a0a0]" role="alert">{error}</p>}
    </div>
  );
}

