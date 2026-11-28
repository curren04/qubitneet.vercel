import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LOCAL_STORAGE_NOTICE } from "@/api/localClient";
import DangerZone from "@/components/tracker/DangerZone";
import EmailSection from "./EmailSection";
import { HtmlSection, OfflineSection, PrintSection, SyncSection } from "./SimpleSections";
import { useAuth } from "@/lib/supabaseAuth";
import { useNavigate } from "@tanstack/react-router";

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-border bg-background p-3">
      <h3 className="mb-2 text-[14px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

export default function SettingsModal({ open, onOpenChange, tracker, exportData }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const printAll = () => {
    onOpenChange(false);
    window.setTimeout(() => window.print(), 250);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="thin-scroll max-h-[88dvh] w-[calc(100vw-1.5rem)] max-w-lg overflow-y-auto rounded-2xl border-border bg-card p-4">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription className="sr-only">Local storage, reports, print, offline and export actions</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Section title="Signed-in account">
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
            <button type="button" onClick={async () => { await signOut(); onOpenChange(false); await navigate({ to: "/login", replace: true }); }} className="mt-3 min-h-[40px] rounded-lg border border-border px-3 text-sm font-semibold hover:bg-accent">Sign out</button>
          </Section>
          <Section title="Where your data is saved">
            <p className="text-[14px] leading-relaxed text-muted-foreground">
              {LOCAL_STORAGE_NOTICE} Use the export options below to keep a backup.
            </p>
          </Section>
          <Section title="Email report"><EmailSection exportData={exportData} /></Section>
          <Section title="Device storage"><SyncSection tracker={tracker} /></Section>
          <Section title="Print"><PrintSection onPrint={printAll} /></Section>
          <Section title="Connection"><OfflineSection tracker={tracker} /></Section>
          <Section title="HTML"><HtmlSection tracker={tracker} exportData={exportData} /></Section>
          <div className="pt-2">
            <DangerZone onResetAll={tracker.resetAll} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
