import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reminderSchema } from "@/lib/validations";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const reminders = await prisma.reminder.findMany({
    where: { userId: user.id },
    include: { group: { select: { id: true, name: true } } },
    orderBy: { dueAt: "asc" },
  });

  return NextResponse.json({ reminders });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = reminderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const reminder = await prisma.reminder.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      message: parsed.data.message,
      dueAt: new Date(parsed.data.dueAt),
      groupId: parsed.data.groupId || null,
    },
    include: { group: { select: { id: true, name: true } } },
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      type: "REMINDER",
      title: "Reminder scheduled",
      message: parsed.data.title,
      link: "/reminders",
    },
  });

  return NextResponse.json({ reminder }, { status: 201 });
}
