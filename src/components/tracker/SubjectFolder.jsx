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
        className="flex min-h-[44px] w-full select-none items-center gap-2 rounded-md border border-[#493f25] bg-[#020202] px-3 py-2 text-left transition hover:border-[#b9a76e] hover:bg-[#060605]"
      >
        <Icon className="h-4 w-4 flex-none" style={{ color: SUBJECT_COLORS[subject] }} />
        <span className="flex-1 text-[15px] font-bold text-foreground">{subject}</span>
        <span className="text-[14px] tabular-nums text-[#d6cba9]">{done}/{total}</span>
        <ChevronDown className={cn("h-4 w-4 flex-none text-[#c9bd98] transition-transform", !open && "-rotate-90")} />
      </button>
      {open && <div className="mt-1 space-y-1">{children}</div>}
    </section>
  );
}

