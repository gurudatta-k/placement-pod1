import { handlePhoneVerifyOtp } from "@/lib/auth-handlers";

export async function POST(request: Request) {
  return handlePhoneVerifyOtp(request);
}
