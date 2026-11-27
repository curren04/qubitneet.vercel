import { Link } from "@tanstack/react-router";
import { BarChart3, CalendarDays, ClipboardList, History } from "lucide-react";

const LINKS = [
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/study-log", label: "Study Log", icon: ClipboardList },
  { to: "/insights", label: "Insights", icon: BarChart3 },
  { to: "/history", label: "Past tests", icon: History },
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
    </div>
  );
}
