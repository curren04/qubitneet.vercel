import { Suspense, lazy } from "react";
import { createFileRoute } from "@tanstack/react-router";
import PanelSpinner from "@/components/tracker/PanelSpinner";

const InsightsPage = lazy(() => import("@/components/insights/InsightsPage"));

export const Route = createFileRoute("/_main/insights")({
  head: () => ({ meta: [{ title: "Insights · NEET Pulse" }] }),
  component: () => (
    <Suspense fallback={<PanelSpinner />}>
      <InsightsPage />
    </Suspense>
  ),
});
