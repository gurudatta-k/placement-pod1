import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notifyGroupMembers } from "@/lib/notifications";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { inviteCode } = await request.json();
  if (!inviteCode || typeof inviteCode !== "string") {
    return NextResponse.json({ error: "Invite code required" }, { status: 400 });
  }

  const group = await prisma.group.findUnique({
    where: { inviteCode: inviteCode.toUpperCase().trim() },
  });
  if (!group) return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });

  const existing = await prisma.groupMember.findUnique({
    where: { userId_groupId: { userId: user.id, groupId: group.id } },
  });
  if (existing) return NextResponse.json({ error: "Already a member" }, { status: 409 });

  await prisma.groupMember.create({
    data: { userId: user.id, groupId: group.id, role: "MEMBER" },
  });

  await notifyGroupMembers(group.id, user.id, {
    type: "MEMBER_JOINED",
    title: "New pod member",
    message: `${user.name} joined ${group.name}`,
    link: `/groups/${group.id}`,
  });

  return NextResponse.json({ groupId: group.id, groupName: group.name });
}
