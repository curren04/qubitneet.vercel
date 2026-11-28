import { useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { popTabPath } from "@/lib/tabStacks";
import { Activity, BookOpen, CalendarDays, ClipboardList, Compass, GraduationCap, History, ListChecks, NotebookPen, Settings2, Target, TrendingUp, UserRound, Clock3 } from "lucide-react";

const PAGE_GROUPS = [
  ["Workspace", [["/schedule", "Schedule", CalendarDays], ["/study-log", "Study Log", ClipboardList], ["/insights", "Insights", TrendingUp], ["/history", "Past Tests", History]]],
  ["Preparation", [["/syllabus", "Syllabus Overview", BookOpen], ["/daily-focus", "Daily Focus", Target], ["/topic-mastery", "Topic Mastery", ListChecks], ["/chapter-completion", "Chapter Completion", Activity], ["/roadmap", "Study Roadmap", Compass], ["/revision-planner", "Revision Planner", Clock3], ["/exam-countdown", "Exam Countdown", GraduationCap]]],
  ["Records & Account", [["/performance", "Exam Performance", TrendingUp], ["/exam-history", "Exam History", History], ["/notes-archive", "Notes Archive", NotebookPen], ["/profile", "Account Settings", UserRound], ["/study-preferences", "Study Preferences", Settings2]]],
];

export default function PageShell({ title, icon: Icon, children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const goBack = () => {
    const previous = popTabPath(location.pathname);
    navigate({ to: previous || "/" });
  };

  return (
    <div className="page-shell thin-scroll h-dvh overflow-y-auto bg-background text-foreground">
      <header className="safe-top sticky top-0 z-20 flex items-center gap-1 border-b border-border bg-background/95 px-2 py-1.5 backdrop-blur">
        <button type="button" onClick={goBack} aria-label="Back" className="no-print inline-flex min-h-[44px] min-w-[44px] select-none items-center justify-center rounded-md hover:bg-accent">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="flex-1 text-[17px] font-bold tracking-tight">
          {Icon && <Icon className="mr-1 inline h-4 w-4 text-[#d9b661]" />} {title}
        </h1>
        <button type="button" onClick={() => window.print()} aria-label="Print page" className="no-print inline-flex min-h-[44px] min-w-[44px] select-none items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
          <Printer className="h-4 w-4" />
        </button>
      </header>
      <main className="safe-bottom mx-auto max-w-[900px] px-3 pb-24 pt-3 md:px-4">{children}</main>
      <footer className="mx-auto max-w-[900px] border-t border-[#d9b661]/20 px-4 pb-24 pt-6 md:pb-8">
        <div className="flex items-center gap-2 text-sm font-bold tracking-wide text-[#d9b661]"><Activity className="h-4 w-4"/> NEET PULSE</div>
        <p className="mt-1 text-xs text-white/45">Your preparation, in rhythm.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">{PAGE_GROUPS.map(([group, items]) => <section key={group}><h2 className="text-[10px] font-bold uppercase tracking-[.18em] text-[#c6a252]">{group}</h2><div className="mt-2 grid gap-1">{items.map(([to, label, Icon]) => <a key={to} href={to} className="inline-flex items-center gap-2 py-1 text-xs text-white/65 hover:text-[#e4c679]"><Icon className="h-3.5 w-3.5"/>{label}</a>)}</div></section>)}</div>
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-[11px] text-white/40"><span>Progress stays private to your account</span><a href="/privacy" className="hover:text-[#d9b661]">Privacy</a><span>© {new Date().getFullYear()} NEET Pulse</span></div>
      </footer>
    </div>
  );
}

