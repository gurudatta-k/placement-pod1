import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveOAuthStartUrl } from "@/lib/auth-api";
import type { OAuthProvider } from "@/types/auth";

const schema = z.object({
  provider: z.enum(["google", "github", "linkedin"]),
  intent: z.enum(["login", "signup"]).default("signup"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid provider or intent" }, { status: 400 });
    }

    const result = resolveOAuthStartUrl(
      parsed.data.provider as OAuthProvider,
      parsed.data.intent
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 503 });
    }

    return NextResponse.json({
      url: result.url,
      mode: result.mode,
      redirect: result.redirect,
    });
  } catch {
    return NextResponse.json({ error: "Failed to start OAuth" }, { status: 500 });
  }
}
