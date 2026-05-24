import { prisma } from "./prisma";
import { sendOtpSms } from "./sms";
import { isTwilioConfigured } from "./auth-methods";

const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function createOtp(phone: string) {
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  await prisma.otpCode.deleteMany({ where: { phone } });
  await prisma.otpCode.create({
    data: { phone, code, expiresAt },
  });

  let channel: "sms" | "dev" = "dev";
  try {
    const result = await sendOtpSms(phone, code);
    channel = result.channel;
    if (!result.delivered) {
      console.log(`[OTP dev] ${phone} → ${code}`);
    }
  } catch (e) {
    console.error("[OTP SMS error]", e);
    if (isTwilioConfigured()) throw e;
    console.log(`[OTP fallback] ${phone} → ${code}`);
  }

  return { code, expiresAt, channel };
}

export async function verifyOtp(phone: string, code: string) {
  const record = await prisma.otpCode.findFirst({
    where: { phone },
    orderBy: { createdAt: "desc" },
  });

  if (!record) return { ok: false as const, error: "No OTP sent. Request a new code." };
  if (record.attempts >= MAX_ATTEMPTS) {
    return { ok: false as const, error: "Too many attempts. Request a new code." };
  }
  if (record.expiresAt < new Date()) {
    return { ok: false as const, error: "OTP expired. Request a new code." };
  }

  if (record.code !== code) {
    await prisma.otpCode.update({
      where: { id: record.id },
      data: { attempts: record.attempts + 1 },
    });
    return { ok: false as const, error: "Invalid code." };
  }

  await prisma.otpCode.delete({ where: { id: record.id } });
  return { ok: true as const };
}
