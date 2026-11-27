import { Suspense, lazy } from "react";
import { createFileRoute } from "@tanstack/react-router";
import PanelSpinner from "@/components/tracker/PanelSpinner";

const StudyLogPage = lazy(() => import("@/components/study-log/StudyLogPage"));

export const Route = createFileRoute("/_main/study-log")({
  head: () => ({ meta: [{ title: "Study Log · NEET Pulse" }] }),
  component: () => (
    <Suspense fallback={<PanelSpinner />}>
      <StudyLogPage />
    </Suspense>
  ),
});
