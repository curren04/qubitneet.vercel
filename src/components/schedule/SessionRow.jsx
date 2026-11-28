import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SUBJECT_COLORS } from "@/lib/chapterSeed";
import { addMinutes, formatTime } from "@/lib/istTime";
import { cn } from "@/lib/utils";

const small = "min-h-[44px] rounded-md border border-input bg-background px-2 text-[14px] text-foreground md:min-h-[32px] md:text-[14px]";
const iconBtn = "inline-flex min-h-[44px] min-w-[44px] select-none items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground md:min-h-[32px] md:min-w-[32px]";

export default function SessionRow({ session, onUpdate, onRemove, onDone, onMissed }) {
  const [minutes, setMinutes] = useState("");
  const [finishing, setFinishing] = useState(false);
  const planned = session.status === "planned";
  const confirm = async () => {
    const m = Number(minutes);
    if (!(m > 0)) return;
    if (await onDone(session, m)) setFinishing(false);
  };
  return (
    <li className={cn("rounded-md border border-border bg-card p-2.5", session.status === "done" && "opacity-70")}>
      <div className="flex items-start gap-2">
        <span className="mt-1.5 h-2 w-2 flex-none rounded-full" style={{ backgroundColor: SUBJECT_COLORS[session.subject] || "hsl(var(--muted-foreground))" }} />
        <div className="min-w-0 flex-1">
          <div className="select-text text-[14px] font-semibold text-foreground">{session.title}</div>
          <div className="text-[14px] text-muted-foreground md:text-[14px]">
            {formatTime(session.start_time)}–{formatTime(addMinutes(session.start_time || "00:00", session.duration_min))} · {session.duration_min} min
            {session.subject ? ` · ${session.subject}` : ""}
            {session.reschedule_count ? ` · rescheduled ${session.reschedule_count}×` : ""}
            {session.status === "done" ? ` · done, ${session.actual_minutes} min recorded` : session.status === "missed" ? " · missed" : ""}
          </div>
        </div>
        <button type="button" aria-label="Delete session" className={iconBtn} onClick={() => onRemove(session.id)}><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
      {planned && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="text-[14px] text-muted-foreground">Min
            <input type="number" min={5} max={240} className={cn(small, "ml-1 w-16")} defaultValue={session.duration_min} onBlur={(e) => Number(e.target.value) > 0 && Number(e.target.value) !== session.duration_min && onUpdate(session.id, { duration_min: Number(e.target.value) })} />
          </label>
          <Select value={session.priority} onValueChange={(v) => onUpdate(session.id, { priority: v })}>
            <SelectTrigger aria-label="Priority" className={cn(small, "w-auto gap-1 px-2")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-[70dvh] overflow-y-auto">
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
          <input aria-label="Start time" type="time" className={small} defaultValue={session.start_time} onBlur={(e) => e.target.value && e.target.value !== session.start_time && onUpdate(session.id, { start_time: e.target.value })} />
          {finishing ? (
            <>
              <input aria-label="Minutes studied" type="number" min={1} max={600} placeholder="Minutes studied" className={cn(small, "w-32")} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
              <button type="button" className={cn(small, "font-semibold")} onClick={confirm}>Record</button>
              <button type="button" aria-label="Cancel" className={iconBtn} onClick={() => setFinishing(false)}><X className="h-3.5 w-3.5" /></button>
            </>
          ) : (
            <>
              <button type="button" className={cn(small, "inline-flex items-center gap-1 font-semibold")} onClick={() => setFinishing(true)}><Check className="h-3.5 w-3.5" /> Done</button>
              <button type="button" className={cn(small, "font-semibold")} onClick={() => onMissed(session.id)}>Missed</button>
            </>
          )}
        </div>
      )}
    </li>
  );
}