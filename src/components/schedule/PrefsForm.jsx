import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SUBJECT_ORDER } from "@/lib/chapterSeed";
import { cn } from "@/lib/utils";

const field = "min-h-[44px] w-full rounded-md border border-input bg-background px-2 text-[14px] text-foreground md:min-h-[36px]";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Num({ label, value, onChange, min = 0, max = 1000 }) {
  return (
    <label className="block text-[14px] font-semibold text-muted-foreground">
      {label}
      <input type="number" inputMode="numeric" min={min} max={max} className={field} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export default function PrefsForm({ prefs, onSave }) {
  const [v, setV] = useState({ ...prefs, rest_days: prefs.rest_days || (prefs.rest_day >= 0 ? [prefs.rest_day] : []) });
  const set = (k) => (x) => setV((cur) => ({ ...cur, [k]: x }));
  const toggleRestDay = (day) => setV((cur) => ({ ...cur, rest_day: -1, rest_days: cur.rest_days.includes(day) ? cur.rest_days.filter((d) => d !== day) : [...cur.rest_days, day] }));
  return (
    <div className="space-y-4">
      <section>
        <h3 className="mb-2 text-[13px] font-bold">Daily capacity &amp; study window</h3>
        <div className="grid grid-cols-2 gap-2">
          <Num label="Weekday study capacity (min)" value={v.weekday_minutes} onChange={set("weekday_minutes")} max={900} />
          <Num label="Weekend study capacity (min)" value={v.weekend_minutes} onChange={set("weekend_minutes")} max={900} />
          <Num label="Daily goal (min)" value={v.daily_goal_minutes} onChange={set("daily_goal_minutes")} max={900} />
          <Num label="Buffer allowance (%)" value={v.buffer_percent} onChange={set("buffer_percent")} max={50} />
          <label className="block text-[14px] font-semibold text-muted-foreground">Start time<input type="time" className={field} value={v.start_time} onChange={(e) => set("start_time")(e.target.value)} /></label>
          <label className="block text-[14px] font-semibold text-muted-foreground">End time<input type="time" className={field} value={v.end_time || "23:59"} onChange={(e) => set("end_time")(e.target.value)} /></label>
        </div>
      </section>
      <section>
        <h3 className="mb-2 text-[13px] font-bold">Session structure</h3>
        <div className="grid grid-cols-2 gap-2">
          <Num label="Minutes per unfinished subtopic" value={v.minutes_per_subtopic} onChange={set("minutes_per_subtopic")} min={3} max={90} />
          <Num label="Maximum sessions per day" value={v.max_sessions_per_day} onChange={set("max_sessions_per_day")} min={1} max={16} />
          <Num label="Minimum session length (min)" value={v.min_session_minutes} onChange={set("min_session_minutes")} min={5} max={120} />
          <Num label="Maximum session length (min)" value={v.max_session_minutes} onChange={set("max_session_minutes")} min={5} max={240} />
          <Num label="Break between sessions (min)" value={v.break_minutes} onChange={set("break_minutes")} max={60} />
          <label className="block text-[14px] font-semibold text-muted-foreground">Distribution strategy
            <Select value={v.distribution_strategy} onValueChange={set("distribution_strategy")}>
              <SelectTrigger aria-label="Distribution strategy" className={cn(field, "mt-1")}><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="respect_subject_priority">Respect subject priority</SelectItem><SelectItem value="balanced_subject_rotation">Balanced subject rotation</SelectItem><SelectItem value="strict_rotating_order">Strict rotating order</SelectItem></SelectContent>
            </Select>
          </label>
        </div>
      </section>
      <section>
        <h3 className="text-[13px] font-bold">Rest days</h3>
        <p className="mb-2 text-[12px] text-muted-foreground">Select any days that should remain free of generated sessions.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{DAYS.map((day, index) => <label key={day} className="flex items-center gap-2 text-[13px] text-muted-foreground"><input type="checkbox" checked={v.rest_days.includes(index)} onChange={() => toggleRestDay(index)} />{day}</label>)}</div>
      </section>
      <section>
        <h3 className="text-[13px] font-bold">Subject weighting</h3>
        <p className="mb-2 text-[12px] text-muted-foreground">Higher priority receives a larger share of the generated study blocks.</p>
        <div className="grid grid-cols-2 gap-2">
          {SUBJECT_ORDER.map((s) => <label key={s} className="block text-[14px] text-muted-foreground">{s}<Select value={String(v.subject_priority[s])} onValueChange={(val) => setV((c) => ({ ...c, subject_priority: { ...c.subject_priority, [s]: Number(val) } }))}><SelectTrigger aria-label={`${s} priority`} className={cn(field, "mt-0.5")}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="1">Low</SelectItem><SelectItem value="2">Medium</SelectItem><SelectItem value="3">High</SelectItem></SelectContent></Select></label>)}
        </div>
      </section>
      <button type="button" onClick={() => onSave(v)} className="min-h-[44px] select-none rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted md:min-h-[36px]">
        Save preferences
      </button>
    </div>
  );
}

