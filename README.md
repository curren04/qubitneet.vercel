# NEET Pulse

NEET Pulse is a study planner with email/password accounts. Signed-in users can sync checklist progress, logs, scores, schedules, preferences, reviews, and countdown overrides between devices. A local browser copy is kept for fast access and export.

Use **Settings -> Download full HTML copy** or **Print / Save PDF** to keep a backup. Clearing browser site data removes only the local copy. Settings also has an account-level study-data eraser.

Calendar export creates an `.ics` file for planned sessions. Email reports open the visitor's email app with a draft; NEET Pulse does not connect to an email account or send mail.

Supabase Auth handles account sign-in and password recovery. Study data is stored in a Supabase row protected by row-level security so each account can access only its own data. Vercel Web Analytics measures page views. See the [privacy policy](src/routes/privacy.jsx).

## Build

Install dependencies with `npm install`, then run `npm run build` and `npm run lint`.

## Hosting

The app builds as a Vercel-hosted TanStack Start application. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` on Vercel. Do not put a Supabase service-role key in browser code. Apply the schema in `supabase/migrations/20261127000100_neet_pulse_user_data.sql` before using account sync.

The original Base44 app, its login, and its data are separate and remain unchanged. The private point-in-time export of its current records is saved outside this project in the workspace outputs folder.

See [DEPLOYMENT.md](DEPLOYMENT.md) for the Vercel project identifiers, production domain, build settings, and recovery steps. The user-by-user Base44 data export is deliberately excluded from this source project.

