"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  Button,
  Card,
  Input,
  Label,
  Select,
  Textarea,
  Badge,
  EmptyState,
} from "@/components/ui";
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/constants";

type Application = {
  id: string;
  company: string;
  role: string;
  status: string;
  notes: string | null;
  group: { id: string; name: string } | null;
};

type Group = { id: string; name: string };

function ApplicationsContent() {
  const searchParams = useSearchParams();
  const groupIdParam = searchParams.get("groupId");
  const [applications, setApplications] = useState<Application[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  function load() {
    const q = groupIdParam ? `?groupId=${groupIdParam}` : "";
    fetch(`/api/applications${q}`)
      .then((r) => r.json())
      .then((d) => setApplications(d.applications ?? []));
  }

  useEffect(() => {
    load();
    fetch("/api/groups")
      .then((r) => r.json())
      .then((d) => setGroups(d.groups ?? []));
  }, [groupIdParam]);

  async function addApplication(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: form.get("company"),
        role: form.get("role"),
        status: form.get("status"),
        notes: form.get("notes"),
        groupId: form.get("groupId") || undefined,
        appliedAt: form.get("appliedAt") || undefined,
      }),
    });
    setLoading(false);
    setShowForm(false);
    e.currentTarget.reset();
    load();
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this application?")) return;
    await fetch(`/api/applications/${id}`, { method: "DELETE" });
    load();
  }

  const byStatus = APPLICATION_STATUSES.map((status) => ({
    status,
    items: applications.filter((a) => a.status === status),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Application tracker</h1>
          <p className="text-slate-600">Track your pipeline from saved to offer</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Add application"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <form onSubmit={addApplication} className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="company">Company</Label>
              <Input id="company" name="company" required />
            </div>
            <div>
              <Label htmlFor="role">Role</Label>
              <Input id="role" name="role" required />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue="SAVED">
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="groupId">Pod (optional)</Label>
              <Select id="groupId" name="groupId" defaultValue={groupIdParam ?? ""}>
                <option value="">Personal</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="appliedAt">Applied date</Label>
              <Input id="appliedAt" name="appliedAt" type="date" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={2} />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : "Save application"}
            </Button>
          </form>
        </Card>
      )}

      {applications.length === 0 ? (
        <EmptyState title="No applications" description="Add your first role to start tracking." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-4 xl:grid-cols-7 overflow-x-auto">
          {byStatus.map((col) => (
            <div key={col.status} className="min-w-[200px] rounded-xl bg-slate-100/80 p-3">
              <h3 className="mb-3 text-sm font-semibold text-slate-700">
                {STATUS_LABELS[col.status]} ({col.items.length})
              </h3>
              <div className="space-y-2">
                {col.items.map((a) => (
                  <Card key={a.id} className="p-3">
                    <p className="font-medium text-sm">{a.role}</p>
                    <p className="text-xs text-slate-600">{a.company}</p>
                    {a.group && (
                      <p className="mt-1 text-xs text-indigo-600">{a.group.name}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1">
                      <Select
                        className="text-xs py-1"
                        value={a.status}
                        onChange={(e) => updateStatus(a.id, e.target.value)}
                      >
                        {APPLICATION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABELS[s]}
                          </option>
                        ))}
                      </Select>
                      <Button variant="ghost" className="text-xs" onClick={() => remove(a.id)}>
                        Delete
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <ApplicationsContent />
    </Suspense>
  );
}
