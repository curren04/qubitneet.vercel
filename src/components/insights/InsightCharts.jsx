import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SUBJECT_COLORS } from "@/lib/chapterSeed";
import { dailySeries, lastDays, logMinutesByDate, subjectMinutes } from "@/lib/insightsData";
import { formatDate } from "@/lib/istTime";
import { sortByDate } from "@/lib/scoreProjection";

const grid = "hsl(var(--border))";
const axis = { fontSize: 14, fill: "hsl(var(--muted-foreground))" };
const tip = { background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", color: "hsl(var(--popover-foreground))", fontSize: 14, borderRadius: 6 };

export function Panel({ title, note, children }) {
  return (
    <section className="rounded-lg border border-border bg-card p-3">
      <h3 className="text-[14px] font-bold text-foreground">{title}</h3>
      {note && <p className="text-[14px] text-muted-foreground">{note}</p>}
      <div className="mt-2">{children}</div>
    </section>
  );
}

const Empty = ({ text }) => <p className="py-6 text-center text-[14px] text-muted-foreground">{text}</p>;

export function PlannedActualChart({ logs, sessions, today }) {
  const data = dailySeries(logs, sessions, today, 14);
  return (
    <div className="h-[200px]" role="img" aria-label="Planned versus actual hours, last 14 days">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={axis} interval={1} />
          <YAxis tick={axis} />
          <Tooltip contentStyle={tip} />
          <Bar dataKey="planned" name="Planned (h)" fill="#353535" radius={[3, 3, 0, 0]} />
          <Bar dataKey="actual" name="Actual (h)" fill="#e3e1da" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SubjectTimeChart({ logs }) {
  const data = subjectMinutes(logs);
  if (!data.length) return <Empty text="No study time logged yet. Use the Study Clock to log sessions." />;
  return (
    <div className="h-[180px]" role="img" aria-label="Hours logged per subject">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="subject" tick={axis} />
          <YAxis tick={axis} />
          <Tooltip contentStyle={tip} />
          <Bar dataKey="hours" name="Hours" radius={[3, 3, 0, 0]} fill="#c7c8cb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CompletionBars({ stats }) {
  return (
    <ul className="space-y-2">
      {stats.subjects.map((s) => (
        <li key={s.subject}>
          <div className="flex justify-between text-[14px] text-foreground"><span>{s.subject}</span><span className="tabular-nums text-muted-foreground">{s.done}/{s.total} · {s.percent}%</span></div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${s.percent}%`, backgroundColor: SUBJECT_COLORS[s.subject] }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function ConsistencyStrip({ logs, today, goal }) {
  const actual = logMinutesByDate(logs);
  return (
    <div className="grid grid-cols-7 gap-1.5" role="img" aria-label="Study consistency, last 28 days">
      {lastDays(today, 28).map((d) => {
        const m = actual[d] || 0;
        const cls = m <= 0 ? "bg-muted" : m >= goal ? "bg-[#e3e1da]" : "bg-[#353535]";
        return <div key={d} title={`${formatDate(d)}: ${(m / 60).toFixed(1)} h`} className={`h-6 rounded ${cls}`} />;
      })}
    </div>
  );
}

export function ScoreTrendChart({ scores }) {
  const data = sortByDate(scores.filter((s) => s.kind === "neet" && !s.skipped))
    .filter((s) => s.max_score > 0 && typeof s.score === "number")
    .map((s) => ({ label: s.label || s.taken_on, marks: Math.round((s.score / s.max_score) * 720) }));
  if (data.length < 2) return <Empty text={data.length ? "One score so far — add another to see a trend." : "No scores yet."} />;
  return (
    <div className="h-[200px]" role="img" aria-label="NEET mock marks out of 720">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={axis} interval={0} />
          <YAxis tick={axis} domain={[0, 720]} />
          <Tooltip contentStyle={tip} />
          <Line type="monotone" dataKey="marks" name="Marks / 720" stroke="#d9a7ff" strokeWidth={2} dot />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

