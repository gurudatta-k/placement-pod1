# Auth setup — all sign-up methods

## Quick configure (recommended)

```bash
npm run auth:configure
npm run dev
```

This creates/updates `.env` with `AUTH_DEV_OAUTH=true` so **LinkedIn, GitHub, and Gmail work immediately** in dev mode (mock accounts).

## Sign-up methods

| Method | Env variables | Local dev |
|--------|---------------|-----------|
| Email + password | — | Always works |
| Phone OTP | `TWILIO_*` (optional) | Works; code shown in UI |
| Gmail (Google) | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Dev mock if keys missing |
| GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Dev mock if keys missing |
| LinkedIn | `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | Dev mock if keys missing |

## OAuth redirect URIs

Use your `NEXT_PUBLIC_APP_URL` (default `http://localhost:3000`):

```
http://localhost:3000/api/auth/oauth/google/callback
http://localhost:3000/api/auth/oauth/github/callback
http://localhost:3000/api/auth/oauth/linkedin/callback
```

### Google (Gmail)

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials
2. Create **OAuth 2.0 Client ID** (Web application)
3. Authorized redirect URI: `…/api/auth/oauth/google/callback`
4. Copy Client ID and Secret to `.env`

### GitHub

1. [GitHub Developer Settings](https://github.com/settings/developers) → New OAuth App
2. Authorization callback URL: `…/api/auth/oauth/github/callback`
3. Copy Client ID and Secret to `.env`

### LinkedIn

1. [LinkedIn Developers](https://www.linkedin.com/developers/) → Create app
2. Auth → Redirect URLs: `…/api/auth/oauth/linkedin/callback`
3. Products: enable **Sign In with LinkedIn using OpenID Connect**
4. Copy Client ID and Secret to `.env`

## Phone OTP (Twilio)

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxx
TWILIO_PHONE_NUMBER=+15551234567
```

Without Twilio, OTP codes are logged to the terminal and shown in the UI during development.

## Dev OAuth mode

```env
AUTH_DEV_OAUTH=true
```

When OAuth API keys are missing, buttons use `/api/auth/dev/{provider}` with demo accounts:

- `demo.google@placementpod.dev`
- `demo.github@placementpod.dev`
- `demo.linkedin@placementpod.dev`

Set `AUTH_DEV_OAUTH=false` in production.

## Auth API endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/auth/config` | List enabled methods + all endpoints |
| `POST` | `/api/auth/email/signup` | Email sign-up |
| `POST` | `/api/auth/email/login` | Email sign-in |
| `POST` | `/api/auth/phone/send` | Send OTP |
| `POST` | `/api/auth/phone/verify` | Verify OTP & create session |
| `POST` | `/api/auth/oauth/start` | Body: `{ provider, intent }` → `{ url }` |
| `GET` | `/api/auth/oauth/:provider` | OAuth redirect (live) |
| `GET` | `/api/auth/dev/:provider` | OAuth redirect (dev mock) |
| `POST` | `/api/auth/logout` | End session |

## Check configuration

```bash
curl http://localhost:3000/api/auth/config
```

## Fix: `findUnique` error on sign-up

If OAuth sign-up fails with `Cannot read properties of undefined (reading 'findUnique')`, restart the dev server so Prisma reloads with the `OAuthAccount` model:

```bash
# Stop the server (Ctrl+C), then:
npx prisma generate
npm run dev
```
