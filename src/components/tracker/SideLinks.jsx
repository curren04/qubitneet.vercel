import { Link, useLocation } from "@tanstack/react-router";
import { Activity, BarChart3, BookOpen, CalendarDays, ClipboardList, Clock3, Compass, GraduationCap, History, ListChecks, NotebookPen, Settings2, Target, TrendingUp, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const GROUPS = [
  { title: "WORKSPACE", items: [
    ["/schedule", "Schedule", CalendarDays], ["/study-log", "Study Log", ClipboardList],
    ["/insights", "Insights", BarChart3], ["/history", "Past Tests", History],
  ] },
  { title: "PREPARATION TOOLS", items: [
    ["/syllabus", "Syllabus Overview", BookOpen], ["/daily-focus", "Daily Focus", Target],
    ["/topic-mastery", "Topic Mastery", ListChecks], ["/chapter-completion", "Chapter Completion", Activity],
    ["/roadmap", "Study Roadmap", Compass], ["/revision-planner", "Revision Planner", Clock3],
    ["/exam-countdown", "Exam Countdown", GraduationCap],
  ] },
  { title: "ANALYSIS & RECORDS", items: [
    ["/performance", "Exam Performance", TrendingUp], ["/exam-history", "Exam History", History],
    ["/notes-archive", "Notes Archive", NotebookPen],
  ] },
  { title: "ACCOUNT", items: [
    ["/profile", "Account Settings", UserRound], ["/study-preferences", "Study Preferences", Settings2],
  ] },
];

export default function SideLinks() {
  const location = useLocation();
  return (
    <nav aria-label="Workspace pages" className="flex flex-col gap-0.5 border-t border-[#252525] pt-2">
      {GROUPS.map((group) => (
        <section className="workspace-page-group" key={group.title}>
          <h2 className="workspace-page-heading">{group.title}</h2>
          {group.items.map(([to, label, Icon]) => (
            <Link key={to} to={to} aria-current={location.pathname === to ? "page" : undefined}
              className={cn("workspace-page-link", location.pathname === to && "active")}>
              <Icon className="h-4 w-4" aria-hidden="true" /> <span>{label}</span>
            </Link>
          ))}
        </section>
      ))}
    </nav>
  );
}

