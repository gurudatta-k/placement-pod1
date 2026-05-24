import { NotificationType } from "@prisma/client";
import { prisma } from "./prisma";

export async function notifyGroupMembers(
  groupId: string,
  excludeUserId: string,
  data: {
    type: NotificationType;
    title: string;
    message: string;
    link?: string;
  }
) {
  const members = await prisma.groupMember.findMany({
    where: { groupId, userId: { not: excludeUserId } },
    select: { userId: true },
  });

  if (members.length === 0) return;

  await prisma.notification.createMany({
    data: members.map((m) => ({
      userId: m.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      link: data.link,
    })),
  });
}

export async function notifyUser(
  userId: string,
  data: {
    type: NotificationType;
    title: string;
    message: string;
    link?: string;
  }
) {
  await prisma.notification.create({
    data: { userId, ...data },
  });
}
