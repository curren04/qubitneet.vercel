import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/reports/status")({
  server: {
    handlers: {
      GET: async () => {
        const configured = Boolean(
          process.env.CRON_SECRET &&
          process.env.RESEND_API_KEY &&
          process.env.REPORTS_FROM_EMAIL &&
          process.env.VITE_SUPABASE_URL &&
          process.env.SUPABASE_SERVICE_ROLE_KEY
        );
        return new Response(JSON.stringify({ configured }), {
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
