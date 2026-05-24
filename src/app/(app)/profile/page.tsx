"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui";

type User = {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  headline: string | null;
  university: string | null;
  graduationYear: number | null;
  skills: string | null;
};

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user));
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setMessage("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        bio: form.get("bio") || undefined,
        headline: form.get("headline") || undefined,
        university: form.get("university") || undefined,
        graduationYear: form.get("graduationYear") || null,
        skills: form.get("skills") || undefined,
      }),
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setMessage("Profile saved.");
    } else {
      setMessage("Failed to save profile.");
    }
  }

  if (!user) {
    return <p className="text-slate-500">Loading profile…</p>;
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-slate-600">Manage how you appear in your placement pods</p>
      </div>
      <Card>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user.email} disabled />
          </div>
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" defaultValue={user.name} required />
          </div>
          <div>
            <Label htmlFor="headline">Headline</Label>
            <Input
              id="headline"
              name="headline"
              defaultValue={user.headline ?? ""}
              placeholder="e.g. CS grad seeking SWE roles"
            />
          </div>
          <div>
            <Label htmlFor="university">University</Label>
            <Input id="university" name="university" defaultValue={user.university ?? ""} />
          </div>
          <div>
            <Label htmlFor="graduationYear">Graduation year</Label>
            <Input
              id="graduationYear"
              name="graduationYear"
              type="number"
              defaultValue={user.graduationYear ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="skills">Skills (comma-separated)</Label>
            <Input id="skills" name="skills" defaultValue={user.skills ?? ""} />
          </div>
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" name="bio" rows={4} defaultValue={user.bio ?? ""} />
          </div>
          {message && <p className="text-sm text-emerald-600">{message}</p>}
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
