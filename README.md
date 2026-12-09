# Alga Alle — Website

The website of **Alga Alle** (አልጋ አለ), the travel platform for Ethiopia:
[algalle.com](https://algalle.com).

Travelers find and book hotels, restaurants, drivers, trips and tour guides.
Providers manage their listings, prices and bookings, and the Alga Alle team runs
the platform from the admin pages.

- Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix)
- Backend: the Django API in [travle-backend](https://github.com/AmanEthiopia/travle-backend).
  The mobile app ([Alga-ale_mobileApp](https://github.com/AmanEthiopia/Alga-ale_mobileApp)) uses the same API.

> This repository is **public**. Never commit keys, tokens or `.env` files.

## Run it locally

Needs Node.js 20+.

```bash
pnpm install          # or npm install
pnpm dev              # http://localhost:3000
```

By default the site talks to the production API. To use a local backend, create
`.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### Environment variables

| Variable | Default | What for |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://api.aman.yichalal.ai/api/v1` | The REST API |
| `NEXT_PUBLIC_MEDIA_URL` | `https://api.aman.yichalal.ai` | Where uploaded photos are served |
| `BACKEND_PROXY_URL` | `https://api.aman.yichalal.ai` | Target of the `/api/proxy` rewrite in `next.config.mjs` |
| `NEXT_PUBLIC_SITE_URL` | `https://www.algalle.com` | Canonical URL, sitemap, robots |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | — | Google sign-in. The **web** OAuth client that the backend checks; add your origin (e.g. `http://localhost:3000`) to it in Google Cloud |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | — | Google Analytics (optional) |
| `NEXT_PUBLIC_SENTRY_DSN` | — | Error reports to Sentry (optional; off when empty). No personal data or console logs are sent |
| `SENTRY_AUTH_TOKEN` | — | Build-time only, never `NEXT_PUBLIC_`. A Sentry organization token; when set, the build uploads source maps to Sentry (project `algalle-web`) and deletes them, so live errors show the real code. A failed upload only warns |

`NEXT_PUBLIC_*` values are built into the page, so a change needs a new build.

## Checks

```bash
npx tsc --noEmit -p .    # type check
pnpm lint
pnpm build
```

There is no test suite here; the backend has the tests.

## Where things are

```
app/
  (dashboard)/     signed-in travelers: bookings, wishlist, messages, settings
  (provider)/      providers: listings, prices, bookings, arrivals, earnings, featured
  (admin)/         staff: verifications, stays and commission, private stays, featured
  book/            booking forms for each kind of listing
  business/        Business & Diplomats, including the premium private stay request
  …                public pages: hotels, restaurants, transport, guides, cities, planner
components/        UI by feature; components/ui holds the shadcn primitives
lib/api/           one module per backend area (bookings, pricing, privacy, stays, …)
lib/utils/         money (ETB/USD), offers, media URLs, errors
middleware.ts      sends signed-out users to login and keeps travelers and providers apart
docs/BRAND.md      colours, type and logo rules
```

## Conventions

- **Brand:** the name is written **Alga Alle**, in Amharic **አልጋ አለ**. Colours and the
  logo follow `docs/BRAND.md`.
- **Prices** come from the backend in birr; show them with the helpers in
  `lib/utils/money.ts`, which switch between ETB and USD. Don't hard-code a currency.
- **Private stays:** never show a guest's name to a provider unless the API sent it.
  If the API doesn't know a privacy feature, hide the option instead of promising it.
- **Older backend:** new features hide themselves when the API doesn't have them yet,
  so the site keeps working while the backend is being deployed.
- **Next.js 16** differs from older versions. Read `AGENTS.md` and the guides in
  `node_modules/next/dist/docs/` before changing routing or caching.

## Deploy

Vercel builds the site from the `main` branch. Deploy the backend first (or together
with the site) when a change needs new API endpoints.
