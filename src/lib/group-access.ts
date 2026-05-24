import { prisma } from "./prisma";

export async function getMembership(userId: string, groupId: string) {
  return prisma.groupMember.findUnique({
    where: { userId_groupId: { userId, groupId } },
  });
}

export async function requireMembership(userId: string, groupId: string) {
  const membership = await getMembership(userId, groupId);
  if (!membership) return null;
  return membership;
}

export async function getUserGroups(userId: string) {
  return prisma.group.findMany({
    where: { members: { some: { userId } } },
    include: {
      owner: { select: { id: true, name: true } },
      _count: { select: { members: true, jobs: true, applications: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
}
