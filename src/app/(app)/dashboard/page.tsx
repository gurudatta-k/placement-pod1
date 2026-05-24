import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, Button, Badge } from "@/components/ui";
import { formatDistanceToNow } from "date-fns";

export default async function DashboardPage() {
  const user = await requireUser();
  if (!user) redirect("/login");

  const [groups, applications, reminders, notifications] = await Promise.all([
    prisma.group.findMany({
      where: { members: { some: { userId: user.id } } },
      take: 4,
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { members: true, jobs: true } } },
    }),
    prisma.application.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.reminder.findMany({
      where: { userId: user.id, completed: false },
      orderBy: { dueAt: "asc" },
      take: 5,
      include: { group: { select: { name: true } } },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const appStats = await prisma.application.groupBy({
    by: ["status"],
    where: { userId: user.id },
    _count: { status: true },
  });

  const totalApps = appStats.reduce((s, a) => s + a._count.status, 0);
  const offers = appStats.find((a) => a.status === "OFFER")?._count.status ?? 0;
  const interviews =
    (appStats.find((a) => a.status === "INTERVIEW")?._count.status ?? 0) +
    (appStats.find((a) => a.status === "PHONE_SCREEN")?._count.status ?? 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hi, {user.name.split(" ")[0]}</h1>
        <p className="text-slate-600">Your placement journey at a glance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-sm text-slate-500">Pods</p>
          <p className="mt-1 text-3xl font-bold">{groups.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Applications</p>
          <p className="mt-1 text-3xl font-bold">{totalApps}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Interviews</p>
          <p className="mt-1 text-3xl font-bold text-sky-600">{interviews}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Offers</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">{offers}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your pods</h2>
            <Link href="/groups">
              <Button variant="ghost">View all</Button>
            </Link>
          </div>
          <div className="space-y-3">
            {groups.length === 0 ? (
              <Card>
                <p className="text-sm text-slate-600">No pods yet.</p>
                <Link href="/groups" className="mt-2 inline-block">
                  <Button>Create or join a pod</Button>
                </Link>
              </Card>
            ) : (
              groups.map((g) => (
                <Link key={g.id} href={`/groups/${g.id}`}>
                  <Card className="transition hover:border-indigo-200 hover:shadow-md">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{g.name}</p>
                        <p className="text-sm text-slate-500">
                          {g._count.members} members · {g._count.jobs} jobs
                        </p>
                      </div>
                      <span className="text-indigo-600">→</span>
                    </div>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Upcoming reminders</h2>
            <Link href="/reminders">
              <Button variant="ghost">Manage</Button>
            </Link>
          </div>
          <div className="space-y-3">
            {reminders.length === 0 ? (
              <Card>
                <p className="text-sm text-slate-600">No upcoming reminders.</p>
              </Card>
            ) : (
              reminders.map((r) => (
                <Card key={r.id}>
                  <p className="font-medium">{r.title}</p>
                  <p className="text-sm text-slate-500">
                    {formatDistanceToNow(r.dueAt, { addSuffix: true })}
                    {r.group ? ` · ${r.group.name}` : ""}
                  </p>
                </Card>
              ))
            )}
          </div>
        </section>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent applications</h2>
          <Link href="/applications">
            <Button variant="ghost">Tracker</Button>
          </Link>
        </div>
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-slate-500">
                    No applications yet.{" "}
                    <Link href="/applications" className="text-indigo-600 hover:underline">
                      Add one
                    </Link>
                  </td>
                </tr>
              ) : (
                applications.map((a) => (
                  <tr key={a.id} className="border-t">
                    <td className="px-4 py-3">{a.role}</td>
                    <td className="px-4 py-3">{a.company}</td>
                    <td className="px-4 py-3">
                      <Badge tone={a.status === "OFFER" ? "success" : "default"}>
                        {a.status.replace("_", " ")}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {notifications.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Notifications</h2>
          <div className="space-y-2">
            {notifications.map((n) => (
              <Card key={n.id} className={n.read ? "opacity-70" : ""}>
                <p className="font-medium">{n.title}</p>
                <p className="text-sm text-slate-600">{n.message}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {formatDistanceToNow(n.createdAt, { addSuffix: true })}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
