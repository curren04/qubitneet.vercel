import { Activity, List, PanelRight } from "lucide-react";

export default function MobileBar({ percent, onOpenChapters, onOpenProgress }) {
  return (
    <div className="safe-top sticky top-0 z-20 border-b border-border bg-background px-3 py-2 md:hidden">
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenChapters}
          className="inline-flex min-h-[44px] min-w-[44px] select-none items-center gap-1.5 rounded-md border border-input bg-accent px-2.5 py-1.5 text-[14px] font-semibold text-foreground"
        >
          <List className="h-4 w-4" /> Chapters
        </button>
        <div className="flex-1 text-center">
          <span className="inline-flex items-center gap-1.5 text-[14px] font-bold tracking-tight text-foreground">
            <Activity className="h-4 w-4 text-[#e3e1da]" aria-hidden="true" /> NEET Pulse
          </span>
        </div>
        <button
          onClick={onOpenProgress}
          aria-label="Open dashboard"
          className="inline-flex min-h-[44px] min-w-[44px] select-none items-center justify-center gap-1.5 rounded-md border border-input bg-accent px-2.5 py-1.5 text-[14px] font-semibold text-foreground"
        >
          <PanelRight className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <div className="h-[5px] select-none flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-[#e3e1da]" style={{ width: `${percent}%` }} />
        </div>
        <span className="text-[14px] font-bold tabular-nums text-foreground">{percent}%</span>
      </div>
    </div>
  );
}

