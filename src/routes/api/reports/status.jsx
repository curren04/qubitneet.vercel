import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/reports/status")({
  server: {
    handlers: {
      GET: async () => {
        const configured = Boolean(
          process.env.CRON_SECRET &&
          process.env.GMAIL_REPORTS_WEBHOOK_URL &&
          process.env.GMAIL_REPORTS_WEBHOOK_SECRET &&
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
