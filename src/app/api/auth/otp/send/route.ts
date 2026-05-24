import { handlePhoneSendOtp } from "@/lib/auth-handlers";

export async function POST(request: Request) {
  return handlePhoneSendOtp(request);
}
