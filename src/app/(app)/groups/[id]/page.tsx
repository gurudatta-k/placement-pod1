import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/group-access";
import { redirect, notFound } from "next/navigation";
import { Card, Button, Badge } from "@/components/ui";
import { GroupDashboard } from "@/components/group-dashboard";

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const membership = await requireMembership(user.id, id);
  if (!membership) notFound();

  const group = await prisma.group.findUnique({
    where: { id },
    include: {
      owner: { select: { name: true } },
      members: {
        include: { user: { select: { id: true, name: true, headline: true } } },
      },
    },
  });

  if (!group) notFound();

  const tabs = [
    { href: `/groups/${id}`, label: "Overview" },
    { href: `/groups/${id}/jobs`, label: "Job board" },
    { href: `/groups/${id}/resources`, label: "Resources" },
    { href: `/groups/${id}/dashboard`, label: "Progress" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-indigo-600 font-medium">Placement pod</p>
          <h1 className="text-2xl font-bold">{group.name}</h1>
          {group.description && <p className="mt-1 text-slate-600">{group.description}</p>}
          <p className="mt-2 text-sm text-slate-500">
            Led by {group.owner.name} · Invite:{" "}
            <span className="font-mono font-semibold text-indigo-700">{group.inviteCode}</span>
          </p>
        </div>
        <Badge tone="info">{membership.role}</Badge>
      </div>

      <nav className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-2">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href}>
            <Button variant="ghost">{t.label}</Button>
          </Link>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="font-semibold">Members ({group.members.length})</h2>
          <ul className="mt-4 divide-y">
            {group.members.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{m.user.name}</p>
                  {m.user.headline && (
                    <p className="text-sm text-slate-500">{m.user.headline}</p>
                  )}
                </div>
                <Badge>{m.role}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold">Quick links</h3>
            <div className="mt-3 flex flex-col gap-2">
              <Link href={`/groups/${id}/jobs`}>
                <Button className="w-full">Shared job board</Button>
              </Link>
              <Link href={`/groups/${id}/resources`}>
                <Button variant="secondary" className="w-full">
                  Resources hub
                </Button>
              </Link>
              <Link href={`/applications?groupId=${id}`}>
                <Button variant="secondary" className="w-full">
                  Track applications
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>

      <GroupDashboard groupId={id} />
    </div>
  );
}
