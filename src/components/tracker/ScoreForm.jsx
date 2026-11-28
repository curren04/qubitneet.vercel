import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { KIND_LABELS } from "@/lib/scoreProjection";
import { examEndMs, examStartMs } from "@/lib/examSchedule";
import { todayIST } from "@/lib/istTime";

const field = "min-h-[44px] w-full rounded-md border border-input bg-background px-2.5 text-[14px] text-foreground md:min-h-[36px]";
const btn = "inline-flex min-h-[44px] select-none items-center justify-center rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted md:min-h-[40px]";
const MAX_MARKS = { neet: 720, jee_main: 300, iat: 240, nest: 180, school: 720 };

export default function ScoreForm({ exam, initial, allowKind, allowSkip, onSave, onCancel }) {
  const longTest = exam && examEndMs(exam) - examStartMs(exam) >= 180 * 60000;
  const [kind, setKind] = useState(initial?.kind || (exam ? "school" : "neet"));
  const [label, setLabel] = useState(initial?.label || "");
  const [takenOn, setTakenOn] = useState(initial?.taken_on || exam?.date || todayIST());
  const [score, setScore] = useState(initial?.score ?? "");
  const [max, setMax] = useState(initial?.max_score ?? (longTest ? 720 : MAX_MARKS[initial?.kind || "neet"]));
  const [notes, setNotes] = useState(initial?.notes || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (skipped) => {
    setError("");
    if (!skipped) {
      const s = Number(score);
      const m = Number(max);
      if (score === "" || Number.isNaN(s) || !(m > 0) || s > m) {
        setError("Enter your score and the total marks (score cannot exceed total).");
        return;
      }
    }
    setBusy(true);
    const ok = await onSave({
      ...(initial?.id ? { id: initial.id } : {}),
      exam_id: exam?.id || initial?.exam_id || "",
      kind,
      label: exam?.name || label || KIND_LABELS[kind],
      taken_on: exam?.date || takenOn,
      skipped,
      ...(skipped ? { notes } : { score: Number(score), max_score: Number(max), notes }),
    });
    setBusy(false);
    if (ok) onCancel?.();
  };

  return (
    <div className="space-y-2">
      {allowKind && (
        <>
          <Select
            value={kind}
            onValueChange={(next) => {
              setKind(next);
              if (!initial?.max_score) setMax(MAX_MARKS[next] || "");
            }}
          >
            <SelectTrigger aria-label="Exam type" className="min-h-[44px] w-full text-[14px] md:min-h-[36px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-[70dvh] overflow-y-auto">
              {Object.entries(KIND_LABELS).map(([k, l]) => (
                <SelectItem key={k} value={k}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input aria-label="Name" className={field} placeholder="Name (e.g. Allen mock 3)" value={label} onChange={(e) => setLabel(e.target.value)} />
          <input aria-label="Date taken" type="date" className={field} value={takenOn} onChange={(e) => setTakenOn(e.target.value)} />
        </>
      )}
      <div className="flex gap-2">
        <input aria-label="Score" inputMode="decimal" type="number" className="min-h-[44px] w-full rounded-md border border-input bg-background px-2.5 text-[14px] text-foreground" placeholder="Marks" value={score} onChange={(e) => setScore(e.target.value)} />
        <input aria-label="Total marks" inputMode="decimal" type="number" className="min-h-[44px] w-full rounded-md border border-input bg-background px-2.5 text-[14px] text-foreground" placeholder="Out of" value={max} onChange={(e) => setMax(e.target.value)} />
      </div>
      {allowKind && <input aria-label="Notes" className={field} placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />}
      {error && <p className="text-[14px] text-destructive" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => submit(false)} className={btn}>
          {busy && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />} Save score
        </button>
        {allowSkip && (
          <button type="button" disabled={busy} onClick={() => submit(true)} className={btn}>Not taken</button>
        )}
        {onCancel && <button type="button" onClick={onCancel} className={btn}>Cancel</button>}
      </div>
    </div>
  );
}

