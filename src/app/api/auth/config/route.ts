import { NextResponse } from "next/server";
import { getMethodsPayload, listAuthEndpoints } from "@/lib/auth-api";
import { getOAuthRedirectUris } from "@/lib/auth-methods";

export async function GET() {
  return NextResponse.json({
    ...getMethodsPayload(),
    redirectUris: getOAuthRedirectUris(),
    endpoints: listAuthEndpoints(),
  });
}
