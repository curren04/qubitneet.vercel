import { Suspense, lazy, useState } from "react";
import { Settings } from "lucide-react";

const SettingsModal = lazy(() => import("@/components/settings/SettingsModal"));

export default function SettingsButton({ tracker, exportData }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-auto flex min-h-[44px] w-full select-none items-center justify-center gap-2 rounded-[11px] border border-border bg-card px-3 py-2 text-[14px] font-semibold text-foreground hover:bg-accent"
      >
        <Settings className="h-4 w-4" /> Settings
      </button>
      {open && (
        <Suspense fallback={null}>
          <SettingsModal open={open} onOpenChange={setOpen} tracker={tracker} exportData={exportData} />
        </Suspense>
      )}
    </>
  );
}