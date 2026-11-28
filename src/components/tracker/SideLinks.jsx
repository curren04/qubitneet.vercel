import { Link } from "@tanstack/react-router";
import { Activity, BarChart3, BookOpen, CalendarDays, ClipboardList, Clock3, Compass, GraduationCap, History, ListChecks, NotebookPen, Settings2, Target, TrendingUp, UserRound } from "lucide-react";

const LINKS = [
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/study-log", label: "Study Log", icon: ClipboardList },
  { to: "/insights", label: "Insights", icon: BarChart3 },
  { to: "/history", label: "Past tests", icon: History },
];

const MORE_LINKS = [
  ["/syllabus", "Syllabus Overview", BookOpen], ["/daily-focus", "Daily Focus", Target],
  ["/topic-mastery", "Topic Mastery", ListChecks], ["/chapter-completion", "Chapter Completion", Activity],
  ["/roadmap", "Study Roadmap", Compass], ["/revision-planner", "Revision Planner", Clock3],
  ["/exam-countdown", "Exam Countdown", GraduationCap], ["/performance", "Exam Performance", TrendingUp],
  ["/exam-history", "Exam History", History], ["/notes-archive", "Notes Archive", NotebookPen],
  ["/profile", "Account Settings", UserRound], ["/study-preferences", "Study Preferences", Settings2],
];

export default function SideLinks() {
  return (
    <div className="flex flex-col gap-0.5 border-t border-border pt-2">
      {LINKS.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className="flex min-h-[44px] select-none items-center gap-2 rounded-md px-2 text-[14px] font-semibold text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Icon className="h-4 w-4" /> {label}
        </Link>
      ))}
      <details className="group">
        <summary className="flex min-h-[44px] cursor-pointer select-none list-none items-center justify-between rounded-md px-2 text-[14px] font-semibold text-muted-foreground hover:bg-accent hover:text-foreground">
          All workspace pages <span className="text-[#c6a252] transition group-open:rotate-180">⌄</span>
        </summary>
        <div className="ml-2 border-l border-[#d9b661]/25 pl-2">
          {MORE_LINKS.map(([to, label, Icon]) => <Link key={to} to={to} className="flex min-h-[40px] select-none items-center gap-2 rounded-md px-2 text-[13px] text-muted-foreground hover:bg-accent hover:text-[#e4c679]"><Icon className="h-4 w-4"/>{label}</Link>)}
        </div>
      </details>
    </div>
  );
}

