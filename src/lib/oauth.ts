import { SignJWT, jwtVerify } from "jose";

import type { OAuthProvider } from "@/types/auth";

export type { OAuthProvider };
export type OAuthIntent = "login" | "signup";

const providers: Record<
  OAuthProvider,
  {
    name: string;
    authUrl: string;
    tokenUrl: string;
    userUrl: string;
    scopes: string;
    clientIdEnv: string;
    clientSecretEnv: string;
    profile: (data: Record<string, unknown>) => {
      id: string;
      email: string | null;
      name: string;
      image?: string | null;
    };
  }
> = {
  google: {
    name: "Google",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    userUrl: "https://www.googleapis.com/oauth2/v2/userinfo",
    scopes: "openid email profile",
    clientIdEnv: "GOOGLE_CLIENT_ID",
    clientSecretEnv: "GOOGLE_CLIENT_SECRET",
    profile: (d) => ({
      id: String(d.id),
      email: (d.email as string) ?? null,
      name: (d.name as string) || "Google User",
      image: (d.picture as string) ?? null,
    }),
  },
  github: {
    name: "GitHub",
    authUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    userUrl: "https://api.github.com/user",
    scopes: "read:user user:email",
    clientIdEnv: "GITHUB_CLIENT_ID",
    clientSecretEnv: "GITHUB_CLIENT_SECRET",
    profile: (d) => ({
      id: String(d.id),
      email: (d.email as string) ?? null,
      name: (d.name as string) || (d.login as string) || "GitHub User",
      image: (d.avatar_url as string) ?? null,
    }),
  },
  linkedin: {
    name: "LinkedIn",
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    userUrl: "https://api.linkedin.com/v2/userinfo",
    scopes: "openid profile email",
    clientIdEnv: "LINKEDIN_CLIENT_ID",
    clientSecretEnv: "LINKEDIN_CLIENT_SECRET",
    profile: (d) => ({
      id: String(d.sub),
      email: (d.email as string) ?? null,
      name: (d.name as string) || "LinkedIn User",
      image: (d.picture as string) ?? null,
    }),
  },
};

export function getProviderConfig(provider: OAuthProvider) {
  return providers[provider];
}

export function isProviderConfigured(provider: OAuthProvider) {
  const cfg = providers[provider];
  return Boolean(process.env[cfg.clientIdEnv] && process.env[cfg.clientSecretEnv]);
}

export function getAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export async function createOAuthState(provider: OAuthProvider, intent: OAuthIntent) {
  return new SignJWT({ provider, intent })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getSecret());
}

export async function verifyOAuthState(state: string) {
  const { payload } = await jwtVerify(state, getSecret());
  if (
    payload.provider !== "google" &&
    payload.provider !== "github" &&
    payload.provider !== "linkedin"
  ) {
    throw new Error("Invalid provider");
  }
  if (payload.intent !== "login" && payload.intent !== "signup") {
    throw new Error("Invalid intent");
  }
  return {
    provider: payload.provider as OAuthProvider,
    intent: payload.intent as OAuthIntent,
  };
}

export function buildAuthorizeUrl(provider: OAuthProvider, state: string) {
  const cfg = providers[provider];
  const clientId = process.env[cfg.clientIdEnv];
  if (!clientId) throw new Error(`${cfg.name} OAuth is not configured`);

  const redirectUri = `${getAppUrl()}/api/auth/oauth/${provider}/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: cfg.scopes,
    state,
  });

  if (provider === "github") {
    params.set("allow_signup", "true");
  }

  return `${cfg.authUrl}?${params.toString()}`;
}

export async function exchangeCode(provider: OAuthProvider, code: string) {
  const cfg = providers[provider];
  const clientId = process.env[cfg.clientIdEnv]!;
  const clientSecret = process.env[cfg.clientSecretEnv]!;
  const redirectUri = `${getAppUrl()}/api/auth/oauth/${provider}/callback`;

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    code,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  const headers: Record<string, string> = {
    "Content-Type": "application/x-www-form-urlencoded",
    Accept: "application/json",
  };

  const res = await fetch(cfg.tokenUrl, { method: "POST", headers, body });
  const tokenData = await res.json();
  if (!res.ok) throw new Error(tokenData.error_description || "Token exchange failed");

  const accessToken = tokenData.access_token as string;

  const profileRes = await fetch(cfg.userUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      ...(provider === "github" ? { "User-Agent": "PlacementPod" } : {}),
    },
  });

  let profileData = await profileRes.json();

  if (provider === "github" && !profileData.email) {
    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "PlacementPod",
      },
    });
    const emails = await emailsRes.json();
    if (Array.isArray(emails)) {
      const primary = emails.find((e: { primary: boolean }) => e.primary) ?? emails[0];
      profileData = { ...profileData, email: primary?.email };
    }
  }

  return cfg.profile(profileData);
}
