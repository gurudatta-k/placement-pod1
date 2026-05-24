import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/group-access";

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

  const [
    group,
    jobsCount,
    openJobs,
    resourcesCount,
    membersCount,
    applicationsByStatus,
    recentJobs,
    recentApplications,
    memberProgress,
  ] = await Promise.all([
    prisma.group.findUnique({
      where: { id },
      select: { id: true, name: true, description: true, inviteCode: true },
    }),
    prisma.job.count({ where: { groupId: id } }),
    prisma.job.count({ where: { groupId: id, status: "OPEN" } }),
    prisma.resource.count({ where: { groupId: id } }),
    prisma.groupMember.count({ where: { groupId: id } }),
    prisma.application.groupBy({
      by: ["status"],
      where: { groupId: id },
      _count: { status: true },
    }),
    prisma.job.findMany({
      where: { groupId: id },
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, company: true, createdAt: true, status: true },
    }),
    prisma.application.findMany({
      where: { groupId: id },
      take: 5,
      orderBy: { updatedAt: "desc" },
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.groupMember.findMany({
      where: { groupId: id },
      include: {
        user: { select: { id: true, name: true } },
      },
    }),
  ]);

  const memberStats = await Promise.all(
    memberProgress.map(async (m) => {
      const apps = await prisma.application.groupBy({
        by: ["status"],
        where: { userId: m.userId, groupId: id },
        _count: { status: true },
      });
      const total = apps.reduce((s, a) => s + a._count.status, 0);
      const offers = apps.find((a) => a.status === "OFFER")?._count.status ?? 0;
      const interviews =
        (apps.find((a) => a.status === "INTERVIEW")?._count.status ?? 0) +
        (apps.find((a) => a.status === "PHONE_SCREEN")?._count.status ?? 0);
      return {
        userId: m.userId,
        name: m.user.name,
        role: m.role,
        totalApplications: total,
        offers,
        interviews,
      };
    })
  );

  return NextResponse.json({
    group,
    stats: {
      jobsCount,
      openJobs,
      resourcesCount,
      membersCount,
      applicationsByStatus: applicationsByStatus.map((a) => ({
        status: a.status,
        count: a._count.status,
      })),
    },
    recentJobs,
    recentApplications,
    memberProgress: memberStats,
  });
}
