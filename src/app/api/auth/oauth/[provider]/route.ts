import { NextResponse } from "next/server";
import {
  buildAuthorizeUrl,
  createOAuthState,
  getProviderConfig,
  isProviderConfigured,
  type OAuthProvider,
} from "@/lib/oauth";
import { getOAuthMode, isDevOAuthEnabled } from "@/lib/auth-methods";

const providers: OAuthProvider[] = ["google", "github", "linkedin"];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider: raw } = await params;
  if (!providers.includes(raw as OAuthProvider)) {
    return NextResponse.json({ error: "Unknown provider" }, { status: 400 });
  }
  const provider = raw as OAuthProvider;

  const { searchParams } = new URL(request.url);
  const intent = searchParams.get("intent") === "signup" ? "signup" : "login";
  const returnTo = intent === "signup" ? "/signup" : "/login";

  const mode = getOAuthMode(provider);

  if (mode === "dev") {
    return NextResponse.redirect(
      new URL(`/api/auth/dev/${provider}?intent=${intent}`, request.url)
    );
  }

  if (mode === "off") {
    const cfg = getProviderConfig(provider);
    const hint = isDevOAuthEnabled()
      ? `${cfg.name} needs API keys in .env`
      : `Set ${cfg.clientIdEnv} and ${cfg.clientSecretEnv}, or enable AUTH_DEV_OAUTH=true for local testing`;
    return NextResponse.redirect(
      new URL(`${returnTo}?error=${encodeURIComponent(hint)}`, request.url)
    );
  }

  if (!isProviderConfigured(provider)) {
    return NextResponse.redirect(
      new URL(`${returnTo}?error=${encodeURIComponent("OAuth not configured")}`, request.url)
    );
  }

  const state = await createOAuthState(provider, intent);
  const url = buildAuthorizeUrl(provider, state);
  return NextResponse.redirect(url);
}
