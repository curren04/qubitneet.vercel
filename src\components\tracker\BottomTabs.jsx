import { useEffect } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { BarChart3, CalendarDays, ClipboardList, History, ListChecks } from "lucide-react";
import { recordPath, resetTab, tabForPath, topOf } from "@/lib/tabStacks";
import { cn } from "@/lib/utils";

const TABS = [
  { tab: "tracker", label: "Tracker", icon: ListChecks },
  { tab: "schedule", label: "Schedule", icon: CalendarDays },
  { tab: "study-log", label: "Log", icon: ClipboardList },
  { tab: "insights", label: "Insights", icon: BarChart3 },
  { tab: "history", label: "Past tests", icon: History },
];

// Fixed mobile-only bottom navigation. Switching tabs resumes that tab's last
// page; re-selecting the active tab resets it to its root. Hidden on md+ where
// the sidebar/links already provide navigation.
export default function BottomTabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const active = tabForPath(location.pathname);

  useEffect(() => {
    recordPath(location.pathname);
  }, [location.pathname]);

  const go = (tab) => {
    if (tab === active) navigate({ to: resetTab(tab) });
    else navigate({ to: topOf(tab) });
  };

  return (
    <nav
      aria-label="Primary"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-background/95 backdrop-blur md:hidden"
    >
      {TABS.map(({ tab, label, icon: Icon }) => {
        const isActive = tab === active;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => go(tab)}
            aria-label={label}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-h-[56px] flex-1 select-none flex-col items-center justify-center gap-1 text-[14px] font-semibold transition-colors",
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="leading-none">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}