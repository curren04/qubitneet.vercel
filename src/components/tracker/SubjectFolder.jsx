import { ChevronDown, Folder, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SubjectFolder({ subject, detail, done, total, open, onToggle, children }) {
  const Icon = open ? FolderOpen : Folder;
  return (
    <section className="mb-2">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[48px] w-full select-none items-center gap-2 rounded-md border border-[#786338] bg-gradient-to-r from-[#120f08] via-[#050505] to-[#020202] px-3 py-2 text-left transition hover:border-[#b8954c] hover:bg-[#060605]"
      >
        <Icon className="h-4 w-4 flex-none text-[#b8954c]" />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-foreground">{subject}</span>
          {detail && <span className="gold-metallic block truncate text-[10px] font-semibold">{detail}</span>}
        </span>
        <span className="text-[14px] tabular-nums text-foreground">{done}/{total}</span>
        <ChevronDown className={cn("h-4 w-4 flex-none text-[#c5c6c8] transition-transform", !open && "-rotate-90")} />
      </button>
      {open && <div className="mt-1 space-y-1">{children}</div>}
    </section>
  );
}
