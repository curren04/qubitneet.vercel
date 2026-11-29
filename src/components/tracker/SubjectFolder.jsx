import { ChevronDown, Folder, FolderOpen } from "lucide-react";
import { SUBJECT_COLORS } from "@/lib/chapterSeed";
import { cn } from "@/lib/utils";

export default function SubjectFolder({ subject, done, total, open, onToggle, children }) {
  const Icon = open ? FolderOpen : Folder;
  return (
    <section className="mb-2">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[44px] w-full select-none items-center gap-2 rounded-md border border-[#35363a] bg-[#171819] px-3 py-2 text-left transition hover:border-[#56585b] hover:bg-[#1b1c1e]"
      >
        <Icon className="h-4 w-4 flex-none" style={{ color: SUBJECT_COLORS[subject] }} />
        <span className="flex-1 text-[15px] font-bold text-foreground">{subject}</span>
        <span className="text-[14px] tabular-nums text-[#d0d1d4]">{done}/{total}</span>
        <ChevronDown className={cn("h-4 w-4 flex-none text-[#c5c6c8] transition-transform", !open && "-rotate-90")} />
      </button>
      {open && <div className="mt-1 space-y-1">{children}</div>}
    </section>
  );
}

