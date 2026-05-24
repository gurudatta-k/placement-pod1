import { NextResponse } from "next/server";
import {
  exchangeCode,
  verifyOAuthState,
  type OAuthProvider,
} from "@/lib/oauth";
import { findOrCreateOAuthUser, signInUser } from "@/lib/user-auth";
import { prisma } from "@/lib/prisma";

const providers: OAuthProvider[] = ["google", "github", "linkedin"];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider: raw } = await params;
  if (!providers.includes(raw as OAuthProvider)) {
    return NextResponse.redirect(new URL("/login?error=invalid_provider", request.url));
  }
  const provider = raw as OAuthProvider;

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  let intent: "login" | "signup" = "login";
  let returnTo = "/login";

  if (oauthError || !code || !state) {
    return NextResponse.redirect(
      new URL(
        `${returnTo}?error=${encodeURIComponent(oauthError || "Sign-in was cancelled")}`,
        request.url
      )
    );
  }

  try {
    const verified = await verifyOAuthState(state);
    intent = verified.intent;
    returnTo = intent === "signup" ? "/signup" : "/login";

    const profile = await exchangeCode(provider, code);

    if (!profile.email) {
      return NextResponse.redirect(
        new URL(
          `${returnTo}?error=${encodeURIComponent("We could not get your email from this provider. Try email sign-up instead.")}`,
          request.url
        )
      );
    }

    if (intent === "login") {
      const account = prisma.oAuthAccount;
      if (!account?.findUnique) {
        throw new Error("Database not ready. Restart the dev server.");
      }
      const linked = await account.findUnique({
        where: {
          provider_providerUserId: {
            provider,
            providerUserId: profile.id,
          },
        },
      });
      if (!linked) {
        const byEmail = await prisma.user.findUnique({ where: { email: profile.email } });
        if (!byEmail) {
          return NextResponse.redirect(
            new URL(
              `${returnTo}?error=${encodeURIComponent("No account found with this provider. Please sign up first.")}`,
              request.url
            )
          );
        }
      }
    }

    const user = await findOrCreateOAuthUser({
      provider,
      providerUserId: profile.id,
      email: profile.email,
      name: profile.name,
      image: profile.image,
    });

    await signInUser(user.id);
    return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch (e) {
    const message = e instanceof Error ? e.message : "oauth_failed";
    return NextResponse.redirect(
      new URL(`${returnTo}?error=${encodeURIComponent(message)}`, request.url)
    );
  }
}
