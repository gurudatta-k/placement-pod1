import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/group-access";
import { resourceSchema } from "@/lib/validations";
import { notifyGroupMembers } from "@/lib/notifications";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!(await requireMembership(user.id, id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const resources = await prisma.resource.findMany({
    where: { groupId: id },
    include: { uploadedBy: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ resources });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!(await requireMembership(user.id, id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = resourceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const resource = await prisma.resource.create({
    data: {
      groupId: id,
      uploadedById: user.id,
      title: parsed.data.title,
      url: parsed.data.url || null,
      type: parsed.data.type,
      description: parsed.data.description,
    },
    include: { uploadedBy: { select: { id: true, name: true } } },
  });

  await notifyGroupMembers(id, user.id, {
    type: "RESOURCE_ADDED",
    title: "New resource shared",
    message: parsed.data.title,
    link: `/groups/${id}/resources`,
  });

  return NextResponse.json({ resource }, { status: 201 });
}
