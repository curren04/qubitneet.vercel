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
  "inline-flex min-h-[44px] md:min-h-[40px] select-none items-center gap-1.5 rounded-md border border-border bg-accent px-2.5 py-1.5 text-[14px] font-semibold text-foreground hover:bg-muted disabled:opacity-40 disabled:hover:bg-accent";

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
    <section className="right-rail-card right-rail-clock select-none">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-extrabold tracking-[0.16em] text-foreground">STUDY CLOCK</h3>
        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
      </div>

      <div className="mt-2 text-[22px] font-bold tabular-nums leading-none text-foreground">{timeStr}</div>
      <div className="text-[14px] text-muted-foreground">{dateStr} · IST</div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="dashboard-stat"><small>This exam</small><b>{formatHMS(examTotal)}</b><span className="mt-1 block text-[10px] text-muted-foreground">Total study time</span></div>
        <div className="dashboard-stat"><small>Today</small><b>{formatHMS(todayTotal)}</b><span className="mt-1 block text-[10px] text-muted-foreground">Study time today</span></div>
      </div>

      <div className="my-3 h-px bg-border" />

      <div className="flex items-center justify-between gap-2">
        <h4 className="text-[13px] font-extrabold tracking-[0.16em] text-[#c9b58f]">FOCUS TIMER</h4>
        <span className="truncate text-[12px] text-muted-foreground">{chapter?.title || "No chapter selected"}</span>
      </div>
      <div className="mt-1 flex items-end gap-2">
        <div
          className={cn(
            "text-[26px] font-bold tabular-nums leading-none text-foreground",
          )}
        >
          {formatHMS(seconds)}
        </div>
        {running && (
          <span className="mb-0.5 inline-flex items-center gap-1 text-[14px] text-muted-foreground">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-foreground" /> running
          </span>
        )}
      </div>
      <div className="mt-1 text-[14px] text-muted-foreground">
        Logged for this chapter: {formatHMS(chapterTotal || 0)}
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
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
    </section>
  );
}

