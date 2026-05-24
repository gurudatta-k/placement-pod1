import { NextResponse } from "next/server";
import { isDevOAuthEnabled } from "@/lib/auth-methods";
import { DEV_OAUTH_PROFILES } from "@/lib/dev-oauth-profiles";
import { findOrCreateOAuthUser, signInUser } from "@/lib/user-auth";
import { prisma } from "@/lib/prisma";
import type { OAuthProvider } from "@/types/auth";

const providers: OAuthProvider[] = ["google", "github", "linkedin"];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> }
) {
  if (!isDevOAuthEnabled()) {
    return NextResponse.json({ error: "Dev OAuth is disabled" }, { status: 403 });
  }

  const { provider: raw } = await params;
  if (!providers.includes(raw as OAuthProvider)) {
    return NextResponse.json({ error: "Unknown provider" }, { status: 400 });
  }
  const provider = raw as OAuthProvider;

  const { searchParams } = new URL(request.url);
  const intent = searchParams.get("intent") === "login" ? "login" : "signup";
  const returnTo = intent === "login" ? "/login" : "/signup";
  const profile = DEV_OAUTH_PROFILES[provider];

  try {
    if (intent === "login") {
      const account = prisma.oAuthAccount;
      if (!account?.findUnique) {
        throw new Error("Database not ready. Restart the dev server (npm run dev).");
      }

      const linked = await account.findUnique({
        where: {
          provider_providerUserId: {
            provider,
            providerUserId: profile.providerUserId,
          },
        },
      });

      if (!linked && profile.email) {
        const byEmail = await prisma.user.findUnique({ where: { email: profile.email } });
        if (!byEmail) {
          return NextResponse.redirect(
            new URL(
              `${returnTo}?error=${encodeURIComponent("No account found. Sign up first.")}`,
              request.url
            )
          );
        }
      } else if (!linked) {
        return NextResponse.redirect(
          new URL(
            `${returnTo}?error=${encodeURIComponent("No account found. Sign up first.")}`,
            request.url
          )
        );
      }
    }

    const user = await findOrCreateOAuthUser({
      provider,
      providerUserId: profile.providerUserId,
      email: profile.email,
      name: profile.name,
      image: profile.image,
    });

    await signInUser(user.id);
    return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch (e) {
    console.error("[dev oauth]", e);
    const message = e instanceof Error ? e.message : "dev_oauth_failed";
    return NextResponse.redirect(
      new URL(`${returnTo}?error=${encodeURIComponent(message)}`, request.url)
    );
  }
}
