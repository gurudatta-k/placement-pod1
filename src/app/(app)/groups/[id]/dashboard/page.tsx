"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, Badge } from "@/components/ui";

type DashboardData = {
  group: { name: string };
  stats: {
    jobsCount: number;
    openJobs: number;
    resourcesCount: number;
    membersCount: number;
    applicationsByStatus: { status: string; count: number }[];
  };
  recentJobs: { id: string; title: string; company: string; status: string }[];
  recentApplications: {
    id: string;
    role: string;
    company: string;
    status: string;
    user: { name: string };
  }[];
  memberProgress: {
    name: string;
    totalApplications: number;
    offers: number;
    interviews: number;
  }[];
};

export default function GroupDashboardPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch(`/api/groups/${id}/dashboard`)
      .then((r) => r.json())
      .then(setData);
  }, [id]);

  if (!data) return <p className="text-slate-500">Loading dashboard…</p>;

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/groups/${id}`} className="text-sm text-indigo-600 hover:underline">
          ← Back to pod
        </Link>
        <h1 className="text-2xl font-bold">{data.group.name} — Progress</h1>
        <p className="text-slate-600">Group-wide tracking and member momentum</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Open jobs", data.stats.openJobs],
          ["Total jobs", data.stats.jobsCount],
          ["Resources", data.stats.resourcesCount],
          ["Members", data.stats.membersCount],
        ].map(([label, value]) => (
          <Card key={label as string}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-3xl font-bold">{value as number}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Applications by status</h2>
          <ul className="mt-4 space-y-2">
            {data.stats.applicationsByStatus.length === 0 ? (
              <li className="text-sm text-slate-500">No applications tracked yet</li>
            ) : (
              data.stats.applicationsByStatus.map((s) => (
                <li key={s.status} className="flex justify-between text-sm">
                  <span>{s.status.replace("_", " ")}</span>
                  <Badge>{s.count}</Badge>
                </li>
              ))
            )}
          </ul>
        </Card>

        <Card>
          <h2 className="font-semibold">Member progress</h2>
          <ul className="mt-4 space-y-2">
            {data.memberProgress.map((m) => (
              <li
                key={m.name}
                className="flex flex-wrap justify-between gap-2 rounded-lg border px-3 py-2 text-sm"
              >
                <span className="font-medium">{m.name}</span>
                <span className="text-slate-500">
                  {m.totalApplications} apps · {m.interviews} interviews · {m.offers} offers
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Recent jobs</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.recentJobs.map((j) => (
              <li key={j.id}>
                {j.title} at {j.company} <Badge>{j.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-semibold">Recent applications</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.recentApplications.map((a) => (
              <li key={a.id}>
                {a.user.name}: {a.role} @ {a.company} <Badge>{a.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
