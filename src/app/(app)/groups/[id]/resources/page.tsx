"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button, Card, Input, Label, Textarea, Select, Badge, EmptyState } from "@/components/ui";
import { RESOURCE_TYPES } from "@/lib/constants";

type Resource = {
  id: string;
  title: string;
  url: string | null;
  type: string;
  description: string | null;
  uploadedBy: { name: string };
};

export default function GroupResourcesPage() {
  const { id } = useParams<{ id: string }>();
  const [resources, setResources] = useState<Resource[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  function load() {
    fetch(`/api/groups/${id}/resources`)
      .then((r) => r.json())
      .then((d) => setResources(d.resources ?? []));
  }

  useEffect(() => {
    load();
  }, [id]);

  async function addResource(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    await fetch(`/api/groups/${id}/resources`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        url: form.get("url"),
        type: form.get("type"),
        description: form.get("description"),
      }),
    });
    setLoading(false);
    setShowForm(false);
    e.currentTarget.reset();
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href={`/groups/${id}`} className="text-sm text-indigo-600 hover:underline">
            ← Back to pod
          </Link>
          <h1 className="text-2xl font-bold">Resources hub</h1>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Add resource"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <form onSubmit={addResource} className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div>
              <Label htmlFor="type">Type</Label>
              <Select id="type" name="type" defaultValue="LINK">
                {RESOURCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="url">URL</Label>
              <Input id="url" name="url" type="url" />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={2} />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : "Share resource"}
            </Button>
          </form>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {resources.length === 0 ? (
          <EmptyState
            title="No resources yet"
            description="Share interview guides, resume templates, and helpful links."
          />
        ) : (
          resources.map((r) => (
            <Card key={r.id}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{r.title}</h3>
                <Badge tone="info">{r.type}</Badge>
              </div>
              {r.description && <p className="mt-2 text-sm text-slate-600">{r.description}</p>}
              <p className="mt-2 text-xs text-slate-400">By {r.uploadedBy.name}</p>
              {r.url && (
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
                >
                  Open resource →
                </a>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
