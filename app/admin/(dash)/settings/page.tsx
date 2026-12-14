"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/admin/AuthProvider";
import { Badge, Button, Card, ErrorBox, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";

interface Tenant { id: number; name: string; slug: string; status: string; published: boolean; maintenance_mode: boolean; }

export default function SettingsPage() {
  const { user, refresh } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [profile, setProfile] = useState({ name: "", email: "", password: "", password_confirmation: "" });

  async function load() {
    try {
      const t = await api.get<Tenant>("/admin/tenant");
      setTenant(t);
      setName(t.name);
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => {
    if (user?.role !== "super_admin") load();
    if (user) setProfile((p) => ({ ...p, name: user.name, email: user.email }));
  }, [user]);

  async function saveOrg() {
    try {
      const t = await api.put<Tenant>("/admin/tenant", { name });
      setTenant(t);
      setMsg("Saved.");
      setTimeout(() => setMsg(""), 2000);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function toggleMaintenance() {
    const t = await api.put<Tenant>("/admin/tenant", { maintenance_mode: !tenant?.maintenance_mode });
    setTenant(t);
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    try {
      const body: any = { name: profile.name, email: profile.email };
      if (profile.password) {
        body.password = profile.password;
        body.password_confirmation = profile.password_confirmation;
      }
      await api.put("/auth/profile", body);
      setMsg("Profile updated.");
      setProfile((p) => ({ ...p, password: "", password_confirmation: "" }));
      refresh();
      setTimeout(() => setMsg(""), 2000);
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (user?.role === "super_admin") {
    return <div><PageHeader title="Settings" subtitle="Platform settings are managed per-tenant." /></div>;
  }

  return (
    <div>
      <PageHeader title="Settings" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {msg && <div className="mb-4 text-sm text-emerald-600">{msg}</div>}
      <div className="space-y-6 max-w-2xl">
        {!tenant ? <Spinner /> : (
          <>
            <Card className="p-6">
              <h2 className="font-semibold mb-4">Organization</h2>
              <div className="space-y-4">
                <Field label="Organization name">
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
                <div className="flex items-center gap-3">
                  <Badge color={tenant.status === "active" ? "green" : "amber"}>{tenant.status}</Badge>
                  <Badge color={tenant.published ? "green" : "slate"}>{tenant.published ? "published" : "not published"}</Badge>
                </div>
                <Button onClick={saveOrg}>Save</Button>
              </div>
            </Card>
            <Card className="p-6">
              <h2 className="font-semibold mb-2">Maintenance mode</h2>
              <p className="text-sm text-slate-500 mb-4">Show a "under maintenance" page to visitors instead of the website.</p>
              <Button variant={tenant.maintenance_mode ? "primary" : "secondary"} onClick={toggleMaintenance}>
                {tenant.maintenance_mode ? "Maintenance ON — turn off" : "Enable maintenance mode"}
              </Button>
            </Card>
          </>
        )}
        <Card className="p-6">
          <h2 className="font-semibold mb-4">Your profile</h2>
          <form onSubmit={saveProfile} className="space-y-4">
            <Field label="Name"><Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
            <Field label="Email"><Input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></Field>
            <Field label="New password (leave blank to keep)"><Input type="password" value={profile.password} onChange={(e) => setProfile({ ...profile, password: e.target.value })} /></Field>
            <Field label="Confirm new password"><Input type="password" value={profile.password_confirmation} onChange={(e) => setProfile({ ...profile, password_confirmation: e.target.value })} /></Field>
            <Button type="submit">Update profile</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
