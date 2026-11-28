import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dailySeries } from "@/lib/insightsData";

// Last 7 days: planned (from your schedule) vs actual (from timer and manual log entries), in hours.
export default function DailyChart({ logs, sessions, today }) {
  const data = dailySeries(logs, sessions, today, 7);
  const grid = "hsl(var(--border))";
  const axisFill = "hsl(var(--muted-foreground))";
  const tipBg = "hsl(var(--popover))";
  const tipBorder = "hsl(var(--border))";
  return (
    <div className="select-none rounded-[11px] border border-border bg-card p-3">
      <h3 className="text-[14px] font-extrabold tracking-[0.15em] text-muted-foreground">DAILY PROGRESS (HOURS)</h3>
      <div className="mt-2 h-[150px]" role="img" aria-label="Planned versus actual study hours for the last 7 days">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: axisFill }} interval={0} />
            <YAxis tick={{ fontSize: 12, fill: axisFill }} allowDecimals />
            <Tooltip contentStyle={{ background: tipBg, border: `1px solid ${tipBorder}`, color: "hsl(var(--popover-foreground))", fontSize: 12, borderRadius: 6 }} />
            <Bar dataKey="planned" name="Planned" fill="#806a3c" radius={[3, 3, 0, 0]} />
            <Bar dataKey="actual" name="Actual" fill="#e1c276" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[14px] text-muted-foreground">Muted gold planned · bright gold actual</p>
    </div>
  );
}

