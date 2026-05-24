import { handleEmailSignup } from "@/lib/auth-handlers";

export async function POST(request: Request) {
  return handleEmailSignup(request);
}
