import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Activity, BookOpen, CalendarDays, ChevronDown, ClipboardList, Clock3, Compass, GraduationCap, History, LayoutDashboard, ListChecks, NotebookPen, Settings2, Target, TrendingUp, UserRound, X } from "lucide-react";
import { cn } from "@/lib/utils";

const GROUPS = [
  { title: "Workspace", items: [["/schedule", "Schedule", CalendarDays], ["/study-log", "Study Log", ClipboardList], ["/insights", "Insights", TrendingUp], ["/history", "Past Tests", History]] },
  { title: "Preparation Tools", items: [["/syllabus", "Syllabus Overview", BookOpen], ["/daily-focus", "Daily Focus", Target], ["/topic-mastery", "Topic Mastery", ListChecks], ["/chapter-completion", "Chapter Completion", Activity], ["/roadmap", "Study Roadmap", Compass], ["/revision-planner", "Revision Planner", Clock3], ["/exam-countdown", "Exam Countdown", GraduationCap]] },
  { title: "Analysis & Records", items: [["/performance", "Exam Performance", TrendingUp], ["/exam-history", "Exam History", History], ["/notes-archive", "Notes Archive", NotebookPen]] },
  { title: "Account", items: [["/profile", "Account Settings", UserRound], ["/study-preferences", "Study Preferences", Settings2]] },
];

export default function WorkspaceNav() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const items = GROUPS.flatMap((g) => g.items);
  const active = items.find(([path]) => path === location.pathname)?.[1] || "Tracker";
  return <>
    <aside className="workspace-nav thin-scroll hidden xl:flex">
      <Link to="/" className="workspace-brand"><span className="brand-mark"><img className="brand-symbol" src="/brandmark.svg" alt="" /></span><span><b>NEET REVISION TRACKER</b><small>NEET PULSE</small></span></Link>
      <Link to="/" className={cn("workspace-link", location.pathname === "/" && "active")}><LayoutDashboard size={16}/> Home</Link>
      {GROUPS.map((group) => <section className="workspace-group" key={group.title}><small>{group.title}</small>{group.items.map(([to, label, Icon]) => <Link key={to} to={to} className={cn("workspace-link", location.pathname === to && "active")}><Icon size={16}/>{label}</Link>)}</section>)}
      <div className="workspace-foot"><span className="status-dot"/> Your progress. Your pace.</div>
    </aside>
    <div className="workspace-mobile xl:hidden">
      <Link to="/" className="workspace-mobile-brand"><span className="brand-mark"><img className="brand-symbol" src="/brandmark.svg" alt="" /></span> NEET PULSE</Link>
      <button type="button" className="workspace-mobile-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>{active}<ChevronDown size={15}/></button>
      {open && <div className="workspace-mobile-menu"><button className="workspace-menu-close" onClick={() => setOpen(false)} aria-label="Close"><X size={18}/></button><Link to="/" onClick={() => setOpen(false)} className="workspace-link">Tracker</Link>{GROUPS.map((g) => <section className="workspace-group" key={g.title}><small>{g.title}</small>{g.items.map(([to,label,Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className={cn("workspace-link", location.pathname === to && "active")}><Icon size={16}/>{label}</Link>)}</section>)}</div>}
    </div>
  </>;
}
