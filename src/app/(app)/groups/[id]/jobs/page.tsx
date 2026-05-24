"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button, Card, Input, Label, Textarea, Badge, EmptyState } from "@/components/ui";

type Job = {
  id: string;
  title: string;
  company: string;
  location: string | null;
  url: string | null;
  description: string | null;
  status: string;
  postedBy: { name: string };
  createdAt: string;
};

export default function GroupJobsPage() {
  const { id } = useParams<{ id: string }>();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  function load() {
    fetch(`/api/groups/${id}/jobs`)
      .then((r) => r.json())
      .then((d) => setJobs(d.jobs ?? []));
  }

  useEffect(() => {
    load();
  }, [id]);

  async function postJob(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    await fetch(`/api/groups/${id}/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        company: form.get("company"),
        location: form.get("location"),
        url: form.get("url"),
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
          <h1 className="text-2xl font-bold">Shared job board</h1>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Post a job"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <form onSubmit={postJob} className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="title">Job title</Label>
              <Input id="title" name="title" required />
            </div>
            <div>
              <Label htmlFor="company">Company</Label>
              <Input id="company" name="company" required />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" />
            </div>
            <div>
              <Label htmlFor="url">Application URL</Label>
              <Input id="url" name="url" type="url" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={3} />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Posting…" : "Post to board"}
            </Button>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {jobs.length === 0 ? (
          <EmptyState title="No jobs posted" description="Be the first to share an opportunity." />
        ) : (
          jobs.map((job) => (
            <Card key={job.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-lg">{job.title}</h3>
                  <p className="text-slate-600">
                    {job.company}
                    {job.location ? ` · ${job.location}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">Posted by {job.postedBy.name}</p>
                </div>
                <Badge tone={job.status === "OPEN" ? "success" : "default"}>{job.status}</Badge>
              </div>
              {job.description && <p className="mt-3 text-sm text-slate-600">{job.description}</p>}
              {job.url && (
                <a
                  href={job.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline"
                >
                  View posting →
                </a>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
