import { useState } from "react";
import { RefreshCw } from "lucide-react";

export default function ExamHeader({ onSync }) {
  const [syncing, setSyncing] = useState(false);

  const sync = async () => {
    setSyncing(true);
    try { await onSync?.(); } finally { setSyncing(false); }
  };

  return (
    <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-3">
      <div className="min-w-0">
        <h1 className="text-[24px] font-extrabold leading-tight tracking-tight text-foreground sm:text-[28px]">NEET Pulse</h1>
        <p className="mt-1 text-[14px] text-muted-foreground">Your one-stop NEET prep tracker</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <button type="button" onClick={sync} disabled={syncing} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#786338] bg-[#050505] px-3 text-[13px] font-semibold text-[#ddc47e] transition hover:border-[#b8954c] hover:bg-[#100e09] disabled:opacity-60">
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} /> {syncing ? "Syncing…" : "Sync now"}
        </button>
        <span className="text-[11px] text-muted-foreground">All changes synced</span>
      </div>
    </header>
  );
}

