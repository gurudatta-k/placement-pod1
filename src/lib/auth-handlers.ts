import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { loginSchema, signupSchema } from "@/lib/validations";
import { createOtp, verifyOtp } from "@/lib/otp";
import { findOrCreatePhoneUser, normalizePhone, signInUser, sessionEmail } from "@/lib/user-auth";
import { z } from "zod";

export async function handleEmailSignup(request: Request) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, authProvider: "email" },
    });

    await createSession({
      id: user.id,
      email: user.email ?? email,
      name: user.name,
    });

    return NextResponse.json({
      user: { id: user.id, email: user.email ?? email, name: user.name },
    });
  } catch (e) {
    console.error("[email signup]", e);
    return NextResponse.json({ error: "Signup failed" }, { status: 500 });
  }
}

export async function handleEmailLogin(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    await createSession({
      id: user.id,
      email: user.email ?? email,
      name: user.name,
    });

    return NextResponse.json({
      user: { id: user.id, email: user.email ?? email, name: user.name },
    });
  } catch (e) {
    console.error("[email login]", e);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

const phoneSendSchema = z.object({
  phone: z.string().min(10).max(20),
});

export async function handlePhoneSendOtp(request: Request) {
  try {
    const body = await request.json();
    const parsed = phoneSendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }

    const phone = normalizePhone(parsed.data.phone);
    const { code, expiresAt, channel } = await createOtp(phone);

    const payload: Record<string, unknown> = {
      ok: true,
      message:
        channel === "sms"
          ? "Verification code sent via SMS"
          : "Verification code generated",
      expiresAt,
      channel,
    };

    if (channel === "dev") {
      payload.devCode = code;
    }

    return NextResponse.json(payload);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to send OTP";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

const phoneVerifySchema = z.object({
  phone: z.string().min(10).max(20),
  code: z.string().length(6),
  name: z.string().min(2).max(100).optional(),
});

export async function handlePhoneVerifyOtp(request: Request) {
  try {
    const body = await request.json();
    const parsed = phoneVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const phone = normalizePhone(parsed.data.phone);
    const result = await verifyOtp(phone, parsed.data.code);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const user = await findOrCreatePhoneUser(phone, parsed.data.name);
    await signInUser(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: sessionEmail(user),
        phone: user.phone,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
