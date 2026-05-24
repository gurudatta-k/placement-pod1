import { NextResponse } from "next/server";
import { requireUser, generateInviteCode } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { groupSchema } from "@/lib/validations";
import { getUserGroups } from "@/lib/group-access";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const groups = await getUserGroups(user.id);
  return NextResponse.json({ groups });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = groupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  let inviteCode = generateInviteCode();
  while (await prisma.group.findUnique({ where: { inviteCode } })) {
    inviteCode = generateInviteCode();
  }

  const group = await prisma.group.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      inviteCode,
      ownerId: user.id,
      members: { create: { userId: user.id, role: "OWNER" } },
    },
    include: { owner: { select: { id: true, name: true } } },
  });

  return NextResponse.json({ group }, { status: 201 });
}
