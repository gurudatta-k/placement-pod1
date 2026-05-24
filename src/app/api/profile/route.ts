import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validations";

export async function PATCH(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { graduationYear, ...rest } = parsed.data;
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      ...rest,
      graduationYear: graduationYear ?? null,
    },
  });

  const { passwordHash: _, ...safe } = updated;
  return NextResponse.json({ user: safe });
}
