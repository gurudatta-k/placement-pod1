import type { AuthMethods, OAuthProvider } from "@/types/auth";
import { getAuthMethods, getOAuthMode, isDevOAuthEnabled } from "./auth-methods";
import { getAppUrl } from "./oauth";

export type AuthIntent = "login" | "signup";

export function getMethodsPayload() {
  return {
    methods: getAuthMethods(),
    devOAuth: isDevOAuthEnabled(),
    appUrl: getAppUrl(),
  };
}

export function resolveOAuthStartUrl(provider: OAuthProvider, intent: AuthIntent) {
  const mode = getOAuthMode(provider);
  const base = getAppUrl();

  if (mode === "off") {
    return {
      ok: false as const,
      error: `${provider} OAuth is not configured. Set API keys or AUTH_DEV_OAUTH=true.`,
    };
  }

  const path =
    mode === "dev"
      ? `/api/auth/dev/${provider}?intent=${intent}`
      : `/api/auth/oauth/${provider}?intent=${intent}`;

  return {
    ok: true as const,
    mode,
    url: `${base}${path}`,
    redirect: true,
  };
}

export function listAuthEndpoints() {
  const methods = getAuthMethods();
  return {
    config: { method: "GET", path: "/api/auth/config" },
    email: {
      signup: { method: "POST", path: "/api/auth/email/signup", enabled: methods.email },
      login: { method: "POST", path: "/api/auth/email/login", enabled: methods.email },
    },
    phone: {
      sendOtp: { method: "POST", path: "/api/auth/phone/send", enabled: methods.phone },
      verifyOtp: { method: "POST", path: "/api/auth/phone/verify", enabled: methods.phone },
    },
    oauth: {
      start: { method: "POST", path: "/api/auth/oauth/start" },
      callback: { method: "GET", path: "/api/auth/oauth/:provider/callback" },
      providers: {
        google: { enabled: methods.oauth.google !== "off", mode: methods.oauth.google },
        github: { enabled: methods.oauth.github !== "off", mode: methods.oauth.github },
        linkedin: { enabled: methods.oauth.linkedin !== "off", mode: methods.oauth.linkedin },
      },
    },
    session: {
      me: { method: "GET", path: "/api/auth/me" },
      logout: { method: "POST", path: "/api/auth/logout" },
    },
  };
}
