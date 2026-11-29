import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy policy · NEET Pulse" }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[720px] px-4 py-8 text-foreground">
      <h1 className="text-[24px] font-bold">NEET Pulse privacy policy</h1>

      <h2 className="mt-6 text-[18px] font-semibold">Information saved</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
        NEET Pulse saves the email address used for your account and your checklist progress, study timer records, planned sessions, daily reviews, exam countdown overrides, preferences, and scores. When you sign in, study data is sent to Supabase and stored with your account so it can sync across your devices. Supabase Auth handles sign-in and password recovery.
      </p>

      <h2 className="mt-6 text-[18px] font-semibold">Local storage and backups</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
        A local copy is kept in this browser to support app use and recovery. Signed-in devices sync through a private database table with rules that restrict each account to its own records. Clearing the browser's site data removes the local copy but not the synced account data. Settings provides a full HTML export, print/PDF, and an option to erase the study data for your account. Keep exported files private because they may contain study notes and scores.
      </p>

      <h2 className="mt-6 text-[18px] font-semibold">Website analytics</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
        NEET Pulse uses Vercel Web Analytics to measure visits and page views. Analytics data may include the page visited, referrer, approximate location, device type, browser, and operating system. Vercel describes this data as anonymous and aggregated, does not use third-party cookies, and discards its short-lived visitor session identifier after 24 hours. See <a className="underline" href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noreferrer">Vercel's analytics privacy details</a>.
      </p>

      <h2 className="mt-6 text-[18px] font-semibold">Calendar and email</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
        Calendar export downloads an `.ics` file for planned sessions; the visitor chooses whether to import it into a calendar app. If enabled in Settings, NEET Pulse sends weekly and post-exam study summaries to the saved recipient through a Google Apps Script owned by the app operator. The script sends from that operator's Gmail account with send-only permission; it cannot read the inbox. Delivery records retain the account ID, report key, recipient, and send time to prevent duplicate messages.
      </p>

      <h2 className="mt-6 text-[18px] font-semibold">Base44 service</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
        NEET Pulse does not read, change, or sync the separate Base44 app's accounts or study records. Base44's own login and data remain governed by that service's settings and policies.
      </p>

      <p className="mt-8 border-t border-border pt-4 text-[14px] text-muted-foreground">Last reviewed: 27 November 2026</p>
    </main>
  );
}
