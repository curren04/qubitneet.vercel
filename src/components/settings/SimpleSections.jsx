import { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { buildOfflineFile } from "@/lib/buildOfflineFile";
import { cn } from "@/lib/utils";

const btn = "inline-flex min-h-[44px] select-none items-center gap-1.5 rounded-md border border-input bg-accent px-3 text-[14px] font-semibold text-foreground hover:bg-muted";

export function SyncSection({ tracker }) {
  return (
    <p className="text-[14px] text-muted-foreground" role="status">
      {tracker.ready ? "Saved automatically in this browser." : "Preparing local storage…"}
    </p>
  );
}

export function PrintSection({ onPrint }) {
  return (
    <button type="button" className={btn} onClick={onPrint || (() => window.print())}>
      <Printer className="h-3.5 w-3.5" /> Print / Save PDF
    </button>
  );
}

export function OfflineSection() {
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  return (
    <div className="flex items-center gap-2 text-[14px] text-muted-foreground" role="status">
      <span className={cn("h-2 w-2 rounded-full", online ? "bg-[#b9e986]" : "bg-[#ff737d]")} />
      {online ? "Online" : "Offline"}
    </div>
  );
}

export function HtmlSection({ tracker, exportData }) {
  const download = () => {
    const html = buildOfflineFile(tracker.chapters, tracker.progress, exportData || {});
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "NEET_Pulse_Offline.html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast.success("HTML copy downloaded");
  };
  return (
    <button type="button" className={btn} onClick={download}>
      <Download className="h-3.5 w-3.5" /> Download full HTML copy
    </button>
  );
}
