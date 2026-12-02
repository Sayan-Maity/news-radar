# NewsRadar

Authenticated React + TypeScript + TailwindCSS News Dashboard instrumented with `@sentry/react`.

## Demo Credentials
- **Username / Email:** `admin@newsrader.com`
- **Password:** `newsradar@100`

## Setup & Run

```bash
cp .env.example .env
# Add your Sentry DSN to VITE_SENTRY_DSN in .env
npm install
npm run dev
```

## Routes
- `/login` — Authenticated sign-in form with demo credentials shown in input placeholders
- `/dashboard` — Searchable & filterable Newsroom card feed with Sentry test triggers
- `/news/:id` — Dynamic article detail page
