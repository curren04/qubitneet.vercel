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
  const [v, setV] = useState({ ...prefs });
  const set = (k) => (x) => setV((cur) => ({ ...cur, [k]: x }));
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Num label="Weekday study (min)" value={v.weekday_minutes} onChange={set("weekday_minutes")} max={720} />
        <Num label="Weekend study (min)" value={v.weekend_minutes} onChange={set("weekend_minutes")} max={720} />
        <Num label="Buffer (% of day)" value={v.buffer_percent} onChange={set("buffer_percent")} max={50} />
        <Num label="Daily goal (min)" value={v.daily_goal_minutes} onChange={set("daily_goal_minutes")} max={720} />
        <Num label="Minutes per subtopic" value={v.minutes_per_subtopic} onChange={set("minutes_per_subtopic")} min={3} max={60} />
        <label className="block text-[14px] font-semibold text-muted-foreground">
          Daily start time
          <input type="time" className={field} value={v.start_time} onChange={(e) => set("start_time")(e.target.value)} />
        </label>
        <label className="col-span-2 block text-[14px] font-semibold text-muted-foreground">
          Rest day
          <Select value={String(v.rest_day)} onValueChange={(val) => set("rest_day")(Number(val))}>
            <SelectTrigger aria-label="Rest day" className={cn(field, "mt-1")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-[70dvh] overflow-y-auto">
              <SelectItem value="-1">No rest day</SelectItem>
              {DAYS.map((d, i) => <SelectItem key={d} value={String(i)}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
        </label>
      </div>
      <div>
        <div className="mb-1 text-[14px] font-semibold text-muted-foreground">Subject priority (more time for higher)</div>
        <div className="grid grid-cols-2 gap-2">
          {SUBJECT_ORDER.map((s) => (
            <label key={s} className="block text-[14px] text-muted-foreground">
              {s}
              <Select
                value={String(v.subject_priority[s])}
                onValueChange={(val) => setV((c) => ({ ...c, subject_priority: { ...c.subject_priority, [s]: Number(val) } }))}
              >
                <SelectTrigger aria-label={`${s} priority`} className={cn(field, "mt-0.5")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-[70dvh] overflow-y-auto">
                  <SelectItem value="1">Low</SelectItem>
                  <SelectItem value="2">Medium</SelectItem>
                  <SelectItem value="3">High</SelectItem>
                </SelectContent>
              </Select>
            </label>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => onSave(v)} className="min-h-[44px] select-none rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted md:min-h-[36px]">
        Save preferences
      </button>
    </div>
  );
}