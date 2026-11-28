import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ThemeProvider } from "next-themes";
import BottomTabs from "@/components/tracker/BottomTabs";
import WorkspaceNav from "@/components/tracker/WorkspaceNav";
import { useAuth } from "@/lib/supabaseAuth";

export const Route = createFileRoute("/_main")({
  ssr: false,
  component: AuthedLayout,
});

function AuthedLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  useEffect(() => { if (!loading && !user) navigate({ to: "/login", replace: true }); }, [loading, user, navigate]);
  if (loading || !user) return <div className="grid h-dvh place-items-center bg-[#090807] text-sm text-white/50">Loading your study space…</div>;
  return (
    // Default to dark but follow the system theme so light-mode users get the
    // semantic-token palette. Tracker components use CSS variables, so both
    // themes render correctly.
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      {location.pathname === "/" ? null : <WorkspaceNav />}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className={location.pathname === "/" ? "h-dvh" : "h-dvh xl:pl-[250px]"}
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
      <BottomTabs />
    </ThemeProvider>
  );
}

