"use client";

import { FormEvent, useEffect, useState } from "react";
import { format } from "date-fns";
import { Button, Card, Input, Label, Textarea, Select, EmptyState } from "@/components/ui";

type Reminder = {
  id: string;
  title: string;
  message: string | null;
  dueAt: string;
  completed: boolean;
  group: { name: string } | null;
};

type Group = { id: string; name: string };

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  function load() {
    fetch("/api/reminders")
      .then((r) => r.json())
      .then((d) => setReminders(d.reminders ?? []));
  }

  useEffect(() => {
    load();
    fetch("/api/groups")
      .then((r) => r.json())
      .then((d) => setGroups(d.groups ?? []));
  }, []);

  async function addReminder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const dueAt = form.get("dueAt") as string;
    await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        message: form.get("message"),
        dueAt: new Date(dueAt).toISOString(),
        groupId: form.get("groupId") || undefined,
      }),
    });
    setLoading(false);
    setShowForm(false);
    e.currentTarget.reset();
    load();
  }

  async function toggleComplete(id: string, completed: boolean) {
    await fetch(`/api/reminders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !completed }),
    });
    load();
  }

  async function remove(id: string) {
    await fetch(`/api/reminders/${id}`, { method: "DELETE" });
    load();
  }

  const upcoming = reminders.filter((r) => !r.completed);
  const done = reminders.filter((r) => r.completed);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reminders & notifications</h1>
          <p className="text-slate-600">Stay on top of deadlines and follow-ups</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "New reminder"}
        </Button>
      </div>

      {showForm && (
        <Card className="max-w-lg">
          <form onSubmit={addReminder} className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required placeholder="Follow up with recruiter" />
            </div>
            <div>
              <Label htmlFor="dueAt">Due</Label>
              <Input id="dueAt" name="dueAt" type="datetime-local" required />
            </div>
            <div>
              <Label htmlFor="groupId">Pod (optional)</Label>
              <Select id="groupId" name="groupId" defaultValue="">
                <option value="">Personal</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" rows={2} />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : "Create reminder"}
            </Button>
          </form>
        </Card>
      )}

      <section>
        <h2 className="mb-3 font-semibold">Upcoming</h2>
        {upcoming.length === 0 ? (
          <EmptyState title="No upcoming reminders" description="Schedule your next follow-up." />
        ) : (
          <div className="space-y-3">
            {upcoming.map((r) => (
              <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{r.title}</p>
                  <p className="text-sm text-slate-500">
                    {format(new Date(r.dueAt), "PPp")}
                    {r.group ? ` · ${r.group.name}` : ""}
                  </p>
                  {r.message && <p className="mt-1 text-sm text-slate-600">{r.message}</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => toggleComplete(r.id, r.completed)}>
                    Done
                  </Button>
                  <Button variant="ghost" onClick={() => remove(r.id)}>
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {done.length > 0 && (
        <section>
          <h2 className="mb-3 font-semibold text-slate-500">Completed</h2>
          <div className="space-y-2 opacity-60">
            {done.map((r) => (
              <Card key={r.id} className="flex justify-between">
                <span className="line-through">{r.title}</span>
                <Button variant="ghost" onClick={() => remove(r.id)}>
                  Delete
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
