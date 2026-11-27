import { useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { clearLocalStudyData } from "@/api/localClient";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const btn = "inline-flex min-h-[44px] select-none items-center justify-center gap-2 rounded-md px-3 py-2 text-[14px] font-semibold";

export default function DangerZone({ onResetAll }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const resetProgress = () => {
    onResetAll?.();
    setConfirmReset(false);
  };

  const clearData = async () => {
    await clearLocalStudyData();
    setConfirmClear(false);
    window.location.reload();
  };

  return (
    <div className="select-none rounded-[11px] border border-destructive/30 bg-destructive/10 p-3">
      <h3 className="text-[14px] font-extrabold tracking-[0.15em] text-destructive">STUDY DATA</h3>
      <p className="mt-1 text-[14px] text-destructive/80">
        Reset affects checklist progress. Erasing removes all NEET Pulse study data from this account and its saved browser copy.
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <button type="button" onClick={() => setConfirmReset(true)} className={`${btn} justify-start border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20`}>
          <RotateCcw className="h-4 w-4" /> Reset checklist progress
        </button>
        <button type="button" onClick={() => setConfirmClear(true)} className={`${btn} justify-start border border-destructive/40 bg-destructive/15 text-destructive hover:bg-destructive/25`}>
          <Trash2 className="h-4 w-4" /> Erase all study data
        </button>
      </div>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent className="safe-bottom border-border bg-card text-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset checklist progress?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Every syllabus topic saved in this browser will be marked incomplete. Study logs, scores, schedule and preferences stay saved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border bg-transparent text-foreground hover:bg-accent hover:text-foreground">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={resetProgress} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Reset progress</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent className="safe-bottom border-border bg-card text-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle>Erase all study data?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This removes checklist progress, study logs, scores, schedules, preferences and daily reviews from this NEET Pulse account and its saved browser copy. Export a backup first if you need one. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border bg-transparent text-foreground hover:bg-accent hover:text-foreground">Keep my data</AlertDialogCancel>
            <AlertDialogAction onClick={clearData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Erase study data</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
