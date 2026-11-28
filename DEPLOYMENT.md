# Deployment and recovery notes

## Vercel project

- Project: `qubitneet`
- Project ID: `prj_PllbPuKEzFy0UihqQFzPDQVsFsiO`
- Canonical production domain: `qubitneet.vercel.app`
- Legacy domain: `neet-pulse-nine.vercel.app` (redirects to the canonical domain)
- Framework: TanStack Start
- Node.js runtime: 26.x
- Install command: `npm install`
- Build command: `npm run lint && npm run build`
- Required environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (publishable key; safe for browser use when database RLS is enabled)

The app has Google and email/password accounts through Supabase Auth. OAuth, signup, and recovery callbacks return to `https://qubitneet.vercel.app`. Study records are cached per account in the browser and synced to `public.neet_pulse_user_data`; row-level security restricts each account to its own row. The schema is recorded in `supabase/migrations/20261127000100_neet_pulse_user_data.sql`. The Supabase Auth Site URL and allowed redirect URLs must include the canonical production domain and `/login` and `/reset-password` paths. Google’s account chooser may show the Supabase project host; removing that label requires a Supabase custom auth domain and a domain the owner controls. Vercel Web Analytics records page views. The app uses Vercel's `@vercel/analytics` package and renders its `Analytics` component from `src/routes/__root.jsx`.

## Local development

1. Install Node.js 26 and npm.
2. Run `npm install`.
3. Run `npm run lint` and `npm run build`.
4. Run `npm run dev` to work locally.

## Deployments

The Vercel project is connected to `curren04/neet-pulse-vercel`. Merges to `main` deploy to the canonical production domain. Preserve the project name, project ID, domain, Node version, install command, and build command.

## Data and privacy

- The Base44 application and its login are separate and unchanged.
- The user-by-user Base44 export is not part of this repository. Keep that private export in a separate secure location.
- No Base44 API credentials, Vercel tokens, passwords, or other secrets belong in this repository.
- The Supabase publishable key is exposed to browsers by design. Never put a Supabase secret/service-role key in the frontend or this repository.
- Web Analytics page views may include visited URL, referrer, approximate location, device type, browser, and operating system. See the [Vercel Web Analytics privacy documentation](https://vercel.com/docs/analytics/privacy-policy).
