import type { AuthMethods, OAuthProvider } from "@/types/auth";
import { isProviderConfigured } from "./oauth";

const OAUTH_PROVIDERS: OAuthProvider[] = ["google", "github", "linkedin"];

export function isDevOAuthEnabled() {
  return process.env.AUTH_DEV_OAUTH === "true";
}

export function isTwilioConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_PHONE_NUMBER
  );
}

export function getOAuthMode(provider: OAuthProvider): AuthMethods["oauth"][OAuthProvider] {
  if (isProviderConfigured(provider)) return "live";
  if (isDevOAuthEnabled()) return "dev";
  return "off";
}

export function getAuthMethods(): AuthMethods {
  const oauth = {} as AuthMethods["oauth"];
  for (const p of OAUTH_PROVIDERS) {
    oauth[p] = getOAuthMode(p);
  }

  return {
    email: true,
    phone: true,
    phoneDelivery: isTwilioConfigured() ? "sms" : "dev",
    oauth,
  };
}

export function getOAuthRedirectUris() {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return OAUTH_PROVIDERS.map((p) => ({
    provider: p,
    uri: `${base}/api/auth/oauth/${p}/callback`,
  }));
}

export function isAnyOAuthAvailable() {
  const m = getAuthMethods();
  return OAUTH_PROVIDERS.some((p) => m.oauth[p] !== "off");
}
