import { handleEmailLogin } from "@/lib/auth-handlers";

export async function POST(request: Request) {
  return handleEmailLogin(request);
}
