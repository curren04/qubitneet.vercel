import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import ScoreForm from "@/components/tracker/ScoreForm";
import { projectFromHistory, sortByDate } from "@/lib/scoreProjection";
import { formatDate } from "@/lib/istTime";

const MAX_MARKS = { neet: 720, jee_main: 300, iat: 240, nest: 180 };
const LABELS = { neet: "NEET", jee_main: "JEE Main", iat: "IAT", nest: "NEST" };
const DIFFICULTY = { jee_main: 0.88, iat: 0.92, nest: 0.88 };
const iconBtn = "inline-flex min-h-[44px] min-w-[44px] select-none items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground";
const box = "rounded-lg border border-border bg-card p-3";

function ProjectionCards({ byKind }) {
  const neetTrend = projectFromHistory(byKind("neet"), MAX_MARKS.neet);

  return (
    <div className="grid grid-cols-2 gap-2">
      {["neet", "jee_main", "iat", "nest"].map((kind) => {
        const own = projectFromHistory(byKind(kind), MAX_MARKS[kind]);
        const estimate = own.ok
          ? own.projected
          : kind === "neet" || !neetTrend.ok
            ? null
            : Math.min(MAX_MARKS[kind], Math.round((neetTrend.pct / 100) * MAX_MARKS[kind] * DIFFICULTY[kind]));
        return (
          <div key={kind} className="rounded-md border border-border bg-background p-2.5">
            <div className="text-[14px] font-semibold text-muted-foreground">{LABELS[kind]}</div>
            <div className="mt-1 text-[21px] font-bold tabular-nums text-foreground">
              {estimate === null ? "—" : estimate}
              <span className="ml-1 text-[14px] font-medium text-muted-foreground">/ {MAX_MARKS[kind]}</span>
            </div>
            {estimate !== null && !own.ok && kind !== "neet" && (
              <div className="text-[14px] text-muted-foreground">Adjusted estimate</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ScoreInsights({ scores, save, remove }) {
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const real = scores.filter((s) => !s.skipped);
  const byKind = useMemo(() => (kind) => sortByDate(real.filter((s) => s.kind === kind)), [real]);
  const sorted = [...real].sort((a, b) => (b.taken_on || "").localeCompare(a.taken_on || ""));

  return (
    <div className="space-y-3">
      <section className={box}>
        <h3 className="text-[14px] font-bold text-foreground">Score history</h3>
        <ul className="mt-1 divide-y divide-border">
          {sorted.map((s) => (
            <li key={s.id} className="py-1.5">
              {editing === s.id ? (
                <ScoreForm initial={s} allowKind={!s.exam_id} onSave={save} onCancel={() => setEditing(null)} />
              ) : (
                <div className="flex items-center gap-1">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-semibold text-foreground">{s.label || LABELS[s.kind] || s.kind}</div>
                    <div className="text-[14px] text-muted-foreground">{s.taken_on ? formatDate(s.taken_on) : ""} · {s.score}/{s.max_score}</div>
                  </div>
                  <button type="button" aria-label="Edit score" className={iconBtn} onClick={() => setEditing(s.id)}><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" aria-label="Delete score" className={iconBtn} onClick={() => remove(s.id)}><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              )}
            </li>
          ))}
        </ul>
        {adding ? (
          <div className="mt-2"><ScoreForm allowKind onSave={save} onCancel={() => setAdding(false)} /></div>
        ) : (
          <button type="button" onClick={() => setAdding(true)} className="mt-2 inline-flex min-h-[44px] select-none items-center gap-1.5 rounded-md border border-input bg-accent px-3 text-[14px] font-semibold">
            <Plus className="h-3.5 w-3.5" /> Add mock score
          </button>
        )}
      </section>

      <section className={box}>
        <h3 className="mb-2 text-[14px] font-bold text-foreground">Projected marks</h3>
        <ProjectionCards byKind={byKind} />
      </section>
    </div>
  );
}