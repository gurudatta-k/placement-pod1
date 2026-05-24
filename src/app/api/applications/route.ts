import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { applicationSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get("groupId");

  const applications = await prisma.application.findMany({
    where: {
      userId: user.id,
      ...(groupId ? { groupId } : {}),
    },
    include: {
      group: { select: { id: true, name: true } },
      job: { select: { id: true, title: true, company: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ applications });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = applicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const application = await prisma.application.create({
    data: {
      userId: user.id,
      company: parsed.data.company,
      role: parsed.data.role,
      status: parsed.data.status,
      notes: parsed.data.notes,
      groupId: parsed.data.groupId || null,
      jobId: parsed.data.jobId || null,
      appliedAt: parsed.data.appliedAt ? new Date(parsed.data.appliedAt) : null,
    },
    include: {
      group: { select: { id: true, name: true } },
      job: { select: { id: true, title: true, company: true } },
    },
  });

  return NextResponse.json({ application }, { status: 201 });
}
