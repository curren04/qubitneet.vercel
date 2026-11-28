# Deployment and recovery notes

## Vercel project

- Project: `neet-pulse`
- Project ID: `prj_PllbPuKEzFy0UihqQFzPDQVsFsiO`
- Production domain: `neet-pulse-nine.vercel.app`
- Framework: TanStack Start
- Node.js runtime: 26.x
- Install command: `npm install`
- Build command: `npm run lint && npm run build`
- Required environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (publishable key; safe for browser use when database RLS is enabled)

The app has email/password accounts through Supabase Auth. Study records are cached per account in the browser and synced to `public.neet_pulse_user_data`; row-level security restricts each account to its own row. The schema is recorded in `supabase/migrations/20261127000100_neet_pulse_user_data.sql`. The Supabase Auth site URL is `https://neet-pulse-nine.vercel.app`, with its deployment URLs allowlisted for confirmation and password-recovery links. Vercel Web Analytics records page views. The app uses Vercel's `@vercel/analytics` package and renders its `Analytics` component from `src/routes/__root.jsx`.

## Local development

1. Install Node.js 26 and npm.
2. Run `npm install`.
3. Run `npm run lint` and `npm run build`.
4. Run `npm run dev` to work locally.

## Deployments

The Vercel project was initially deployed from source files directly. The GitHub repository is `curren04/neet-pulse-vercel`; connect it to the existing Vercel project before relying on automatic deployments. Preserve the project name, project ID, domain, Node version, install command, and build command when connecting it.

## Data and privacy

- The Base44 application and its login are separate and unchanged.
- The user-by-user Base44 export is not part of this repository. Keep that private export in a separate secure location.
- No Base44 API credentials, Vercel tokens, passwords, or other secrets belong in this repository.
- The Supabase publishable key is exposed to browsers by design. Never put a Supabase secret/service-role key in the frontend or this repository.
- Web Analytics page views may include visited URL, referrer, approximate location, device type, browser, and operating system. See the [Vercel Web Analytics privacy documentation](https://vercel.com/docs/analytics/privacy-policy).
