"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Button, Card, Input, Label, Textarea, EmptyState } from "@/components/ui";

type Group = {
  id: string;
  name: string;
  description: string | null;
  inviteCode: string;
  _count: { members: number; jobs: number };
};

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [tab, setTab] = useState<"list" | "create" | "join">("list");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function load() {
    fetch("/api/groups")
      .then((r) => r.json())
      .then((d) => setGroups(d.groups ?? []));
  }

  useEffect(() => {
    load();
  }, []);

  async function createPod(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        description: form.get("description"),
      }),
    });
    setLoading(false);
    if (!res.ok) {
      setError("Could not create pod");
      return;
    }
    e.currentTarget.reset();
    setTab("list");
    load();
  }

  async function joinPod(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/groups/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteCode: form.get("inviteCode") }),
    });
    setLoading(false);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not join pod");
      return;
    }
    window.location.href = `/groups/${data.groupId}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Placement pods</h1>
          <p className="text-slate-600">Career groups for shared job hunting</p>
        </div>
        <div className="flex gap-2">
          <Button variant={tab === "list" ? "primary" : "secondary"} onClick={() => setTab("list")}>
            My pods
          </Button>
          <Button variant={tab === "create" ? "primary" : "secondary"} onClick={() => setTab("create")}>
            Create
          </Button>
          <Button variant={tab === "join" ? "primary" : "secondary"} onClick={() => setTab("join")}>
            Join
          </Button>
        </div>
      </div>

      {tab === "list" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {groups.length === 0 ? (
            <EmptyState
              title="No pods yet"
              description="Create a new placement pod or join with an invite code."
            />
          ) : (
            groups.map((g) => (
              <Link key={g.id} href={`/groups/${g.id}`}>
                <Card className="h-full transition hover:border-indigo-200 hover:shadow-md">
                  <h3 className="font-semibold text-lg">{g.name}</h3>
                  {g.description && <p className="mt-1 text-sm text-slate-600">{g.description}</p>}
                  <p className="mt-3 text-sm text-slate-500">
                    {g._count.members} members · {g._count.jobs} jobs · Code:{" "}
                    <span className="font-mono font-medium text-indigo-600">{g.inviteCode}</span>
                  </p>
                </Card>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "create" && (
        <Card className="max-w-lg">
          <h2 className="font-semibold text-lg">Create a placement pod</h2>
          <form onSubmit={createPod} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="name">Pod name</Label>
              <Input id="name" name="name" required placeholder="e.g. Fall 2026 SWE Cohort" />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={3} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? "Creating…" : "Create pod"}
            </Button>
          </form>
        </Card>
      )}

      {tab === "join" && (
        <Card className="max-w-lg">
          <h2 className="font-semibold text-lg">Join with invite code</h2>
          <form onSubmit={joinPod} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="inviteCode">Invite code</Label>
              <Input id="inviteCode" name="inviteCode" required className="font-mono uppercase" />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? "Joining…" : "Join pod"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
