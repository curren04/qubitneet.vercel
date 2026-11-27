import { createFileRoute } from "@tanstack/react-router";
import Tracker from "@/components/tracker/Tracker";

export const Route = createFileRoute("/_main/")({
  head: () => ({
    meta: [
      { title: "NEET Pulse" },
      { name: "description", content: "NEET revision tracker with exam schedule, study planner and progress charts." },
    ],
  }),
  component: Tracker,
});
