import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/group-access";
import { jobSchema } from "@/lib/validations";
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

  const jobs = await prisma.job.findMany({
    where: { groupId: id },
    include: { postedBy: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ jobs });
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
  const parsed = jobSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const group = await prisma.group.findUnique({ where: { id } });
  const job = await prisma.job.create({
    data: {
      groupId: id,
      postedById: user.id,
      title: parsed.data.title,
      company: parsed.data.company,
      location: parsed.data.location,
      url: parsed.data.url || null,
      description: parsed.data.description,
    },
    include: { postedBy: { select: { id: true, name: true } } },
  });

  await notifyGroupMembers(id, user.id, {
    type: "JOB_POSTED",
    title: "New job posted",
    message: `${parsed.data.title} at ${parsed.data.company} in ${group?.name}`,
    link: `/groups/${id}/jobs`,
  });

  return NextResponse.json({ job }, { status: 201 });
}
