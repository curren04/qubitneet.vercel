import { Suspense, lazy } from "react";
import { createFileRoute } from "@tanstack/react-router";
import PanelSpinner from "@/components/tracker/PanelSpinner";

const SchedulePage = lazy(() => import("@/components/schedule/SchedulePage"));

export const Route = createFileRoute("/_main/schedule")({
  head: () => ({ meta: [{ title: "Study schedule · NEET Pulse" }] }),
  component: () => (
    <Suspense fallback={<PanelSpinner />}>
      <SchedulePage />
    </Suspense>
  ),
});
