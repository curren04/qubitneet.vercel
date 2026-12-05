import { useEffect, useRef, useState } from "react";
import { Clock, Pause, Play, RotateCcw, Save } from "lucide-react";
import { cn } from "@/lib/utils";

export function formatHMS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

const btn =
  "inline-flex min-h-[44px] md:min-h-[42px] select-none items-center gap-2 rounded-lg border border-[#786338] bg-[#100e09] px-3 py-2 text-[13px] font-bold text-[#e3e1da] transition hover:border-[#b8954c] hover:bg-[#19150b] disabled:opacity-40";

export default function StudyClock({ chapter, chapterTotal, todayTotal = 0, examTotal = 0, onLogSession }) {
  const [now, setNow] = useState(() => new Date());
  const [running, setRunning] = useState(false);
  const [display, setDisplay] = useState(0);
  const accRef = useRef(0);
  const startRef = useRef(0);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now();
    const id = window.setInterval(() => {
      setDisplay(accRef.current + (Date.now() - startRef.current));
    }, 200);
    return () => window.clearInterval(id);
  }, [running]);

  const toggle = () => {
    if (running) {
      accRef.current += Date.now() - startRef.current;
      setDisplay(accRef.current);
      setRunning(false);
    } else {
      setRunning(true);
    }
  };

  const reset = () => {
    accRef.current = 0;
    setDisplay(0);
    setRunning(false);
  };

  const save = () => {
    const seconds = Math.floor(display / 1000);
    if (seconds < 1) return;
    onLogSession?.(chapter, seconds);
    reset();
  };

  const seconds = Math.floor(display / 1000);
  const timeStr = now.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour12: true });
  const dateStr = now.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
  });

  return (
    <section className="right-rail-card right-rail-clock select-none border-[#786338] bg-gradient-to-br from-[#100e09] via-[#080808] to-black p-4 shadow-[0_0_24px_#b8954c14]">
      <div className="flex items-center justify-between">
        <h3 className="gold-metallic text-[13px] font-extrabold tracking-[0.16em]">STUDY CLOCK</h3>
        <Clock className="h-3.5 w-3.5 text-[#b8954c]" />
      </div>
      <div className="gold-metallic mt-3 text-[48px] font-extrabold tabular-nums leading-none tracking-tight sm:text-[54px]">{timeStr}</div>
      <div className="mt-1 text-[12px] text-muted-foreground">{dateStr} · IST</div>

      <div className="my-3 h-px bg-gradient-to-r from-[#786338] via-[#30291a] to-transparent" />
      <div className="flex items-center justify-between gap-2">
        <h4 className="gold-metallic text-[13px] font-extrabold tracking-[0.16em]">FOCUS TIMER</h4>
        <span className="max-w-[58%] truncate text-right text-[11px] text-muted-foreground">{chapter?.title || "No chapter selected"}</span>
      </div>
      <div className="mt-3 flex min-h-[68px] items-end gap-3">
        <div className={cn("gold-metallic text-[48px] font-extrabold tabular-nums leading-none tracking-tight sm:text-[54px]")}>{formatHMS(seconds)}</div>
        {running && <span className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#b8954c]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#b8954c]" /> running</span>}
      </div>
      <div className="mt-1 text-[12px] text-muted-foreground">Logged for this chapter: {formatHMS(chapterTotal || 0)}</div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={toggle} className={btn}>
          {running ? (
            <>
              <Pause className="h-3.5 w-3.5" /> Pause
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" /> {display > 0 ? "Resume" : "Start"}
            </>
          )}
        </button>
        <button onClick={reset} className={btn} disabled={!display && !running}>
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
        <button onClick={save} className={btn} disabled={seconds < 1}>
          <Save className="h-3.5 w-3.5" /> Log session
        </button>
      </div>

      <div className="my-4 h-px bg-gradient-to-r from-[#786338] via-[#30291a] to-transparent" />
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-[10px] font-extrabold tracking-[0.16em] text-muted-foreground">TIME SPENT STUDYING</h4>
        <span className="text-[10px] text-muted-foreground">{timeStr} IST</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="dashboard-stat"><small>This exam</small><b>{formatHMS(examTotal)}</b><span className="mt-1 block text-[10px] text-muted-foreground">Total study time</span></div>
        <div className="dashboard-stat"><small>Today</small><b>{formatHMS(todayTotal)}</b><span className="mt-1 block text-[10px] text-muted-foreground">Study time today</span></div>
      </div>
    </section>
  );
}
