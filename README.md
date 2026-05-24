# Placement Pod

Collaborative career platform for placement pods: shared job boards, application tracking, resources, reminders, and group progress dashboards.

## Features

- **Authentication** — Sign up, log in, profile management
- **Placement pods** — Create career groups or join via invite code
- **Shared job board** — Post and browse opportunities within a pod
- **Application tracker** — Kanban-style pipeline (saved → offer)
- **Resources hub** — Share articles, templates, and links
- **Reminders & notifications** — Deadlines plus in-app alerts for pod activity
- **Group dashboard** — Pod stats and member application progress

## Quick start

```bash
npm install
npx prisma migrate dev --name init
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Sign-in methods

Configure everything with one command:

```bash
npm run auth:configure
```

| Method | Configuration |
|--------|----------------|
| **Email + password** | Ready immediately |
| **Phone OTP** | Ready (dev UI); add `TWILIO_*` for real SMS |
| **Gmail / GitHub / LinkedIn** | `AUTH_DEV_OAUTH=true` mocks locally; add API keys for production |

See [docs/AUTH_SETUP.md](docs/AUTH_SETUP.md) for OAuth console steps and redirect URIs.

## Environment

| Variable       | Description                          |
|----------------|--------------------------------------|
| `DATABASE_URL` | SQLite path (default `file:./dev.db`) |
| `AUTH_SECRET`  | Secret for session JWT signing         |
| `NEXT_PUBLIC_APP_URL` | App URL for OAuth callbacks (default `http://localhost:3000`) |

## Stack

- Next.js 16 (App Router)
- Prisma + SQLite
- Tailwind CSS
- JWT sessions (httpOnly cookie)
