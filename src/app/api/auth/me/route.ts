import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });

  const { passwordHash: _, ...safe } = user;
  return NextResponse.json({ user: safe });
}
