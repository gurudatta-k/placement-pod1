"use client";

import { useEffect, useState } from "react";
import { Card, Badge } from "./ui";

type DashboardData = {
  stats: {
    jobsCount: number;
    openJobs: number;
    resourcesCount: number;
    membersCount: number;
    applicationsByStatus: { status: string; count: number }[];
  };
  memberProgress: {
    name: string;
    totalApplications: number;
    offers: number;
    interviews: number;
  }[];
};

export function GroupDashboard({ groupId }: { groupId: string }) {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch(`/api/groups/${groupId}/dashboard`)
      .then((r) => r.json())
      .then(setData);
  }, [groupId]);

  if (!data) return null;

  return (
    <Card>
      <h2 className="font-semibold text-lg">Pod progress snapshot</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <div className="rounded-lg bg-slate-50 p-3 text-center">
          <p className="text-2xl font-bold">{data.stats.openJobs}</p>
          <p className="text-xs text-slate-500">Open jobs</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3 text-center">
          <p className="text-2xl font-bold">{data.stats.resourcesCount}</p>
          <p className="text-xs text-slate-500">Resources</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3 text-center">
          <p className="text-2xl font-bold">{data.stats.membersCount}</p>
          <p className="text-xs text-slate-500">Members</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3 text-center">
          <p className="text-2xl font-bold">{data.stats.jobsCount}</p>
          <p className="text-xs text-slate-500">Total jobs</p>
        </div>
      </div>
      <h3 className="mt-6 font-medium">Member application progress</h3>
      <ul className="mt-3 space-y-2">
        {data.memberProgress.map((m) => (
          <li
            key={m.name}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
          >
            <span className="font-medium">{m.name}</span>
            <span className="flex gap-2">
              <Badge>{m.totalApplications} apps</Badge>
              <Badge tone="info">{m.interviews} interviews</Badge>
              <Badge tone="success">{m.offers} offers</Badge>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
