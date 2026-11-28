import { useState } from "react";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { localClient } from "@/api/localClient";

const field = "min-h-[44px] w-full rounded-md border border-input bg-background px-2.5 text-[14px] text-foreground";

// Countdown overrides are kept in this browser only.
export default function CountdownEditor({ item, onSaved }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(item.status);
  const [date, setDate] = useState(item.date || "");
  const [time, setTime] = useState(item.time || "00:00");
  const [source, setSource] = useState(item.source_url || "");
  const [note, setNote] = useState(item.note || "");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      const existing = await localClient.entities.ExamCountdown.filter({ key: item.key }, { limit: 1 });
      const payload = { key: item.key, status, date: status === "awaiting" ? null : date || null, time, source_url: source, note };
      const record = existing.items[0];
      if (record) await localClient.entities.ExamCountdown.update(record.id, payload);
      else await localClient.entities.ExamCountdown.create(payload);
      toast.success("Countdown updated");
      setOpen(false);
      onSaved?.();
    } catch (error) {
      toast.error(error?.message || "Could not save");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" aria-label={`Edit ${item.label} date`} onClick={() => setOpen(true)} className="inline-flex min-h-[44px] min-w-[44px] select-none items-center justify-center rounded text-muted-foreground hover:text-foreground md:min-h-[28px] md:min-w-[28px]">
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="safe-bottom rounded-2xl">
          <DialogHeader><DialogTitle>{item.label}</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger aria-label="Status" className="min-h-[44px] w-full text-[14px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-[70dvh] overflow-y-auto">
                <SelectItem value="awaiting">Awaiting official date</SelectItem>
                <SelectItem value="tentative">Tentative (official notice says so)</SelectItem>
                <SelectItem value="official">Official date announced</SelectItem>
              </SelectContent>
            </Select>
            {status !== "awaiting" && (
              <div className="flex gap-2">
                <input aria-label="Date" type="date" className={field} value={date} onChange={(e) => setDate(e.target.value)} />
                <input aria-label="Time (IST)" type="time" className={field} value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
            )}
            <input aria-label="Official source link" className={field} placeholder="https:// official notice link" value={source} onChange={(e) => setSource(e.target.value)} />
            <input aria-label="Note" className={field} placeholder="Note" value={note} onChange={(e) => setNote(e.target.value)} />
            <button type="button" disabled={busy} onClick={submit} className="min-h-[44px] w-full select-none rounded-md bg-primary px-3 text-[14px] font-bold text-primary-foreground">
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
