import { Suspense, lazy } from "react";
import { createFileRoute } from "@tanstack/react-router";
import PanelSpinner from "@/components/tracker/PanelSpinner";

const HistoryPage = lazy(() => import("@/components/history/HistoryPage"));

export const Route = createFileRoute("/_main/history")({
  head: () => ({ meta: [{ title: "Past tests · NEET Pulse" }] }),
  component: () => (
    <Suspense fallback={<PanelSpinner />}>
      <HistoryPage />
    </Suspense>
  ),
});
