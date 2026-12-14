"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Paginated, Tenant } from "@/lib/types";
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Modal, PageHeader, Select, Spinner, Td, Th } from "@/components/admin/ui";

const STATUS_COLOR = { active: "green", pending: "amber", suspended: "red" } as const;

export default function SuperTenantsPage() {
  const [data, setData] = useState<Paginated<Tenant> & { domains?: any } | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    name: "", slug: "", category: "ngo",
    admin_name: "", admin_email: "", admin_password: "", domain: "",
  });
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const params = filter ? `?status=${filter}` : "";
      setData(await api.get(`/super/tenants${params}`));
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => { load(); }, [filter]);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/super/tenants", form);
      setShowNew(false);
      setForm({ name: "", slug: "", category: "ngo", admin_name: "", admin_email: "", admin_password: "", domain: "" });
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(t: Tenant, status: string) {
    await api.put(`/super/tenants/${t.id}/status`, { status });
    load();
  }

  async function togglePublish(t: Tenant) {
    await api.post(`/super/tenants/${t.id}/publish`);
    load();
  }

  async function remove(t: Tenant) {
    if (!confirm(`Permanently delete "${t.name}" and ALL its data?`)) return;
    await api.del(`/super/tenants/${t.id}`);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Organizations"
        subtitle="Manage all tenants on the platform"
        actions={<Button onClick={() => setShowNew(true)}>+ New organization</Button>}
      />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      <div className="mb-4">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-48">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </Select>
      </div>
      <Card>
        {!data ? <Spinner /> : data.data.length === 0 ? <Empty /> : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr><Th>Organization</Th><Th>Category</Th><Th>Domain</Th><Th>Status</Th><Th>Site</Th><Th>Users</Th><Th>Actions</Th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.data.map((t: any) => (
                <tr key={t.id}>
                  <Td className="font-medium">{t.name}<div className="text-xs text-slate-400">{t.slug}</div></Td>
                  <Td>{t.category}</Td>
                  <Td className="text-sm">{t.primary_domain?.domain || "—"}</Td>
                  <Td><Badge color={STATUS_COLOR[t.status as keyof typeof STATUS_COLOR] || "slate"}>{t.status}</Badge></Td>
                  <Td><Badge color={t.published ? "green" : "slate"}>{t.published ? "live" : "off"}</Badge></Td>
                  <Td>{t.users?.length ?? 0}</Td>
                  <Td>
                    <div className="flex gap-2 flex-wrap">
                      {t.status !== "active" && <button className="text-emerald-600 text-sm" onClick={() => setStatus(t, "active")}>Approve</button>}
                      {t.status === "active" && <button className="text-amber-600 text-sm" onClick={() => setStatus(t, "suspended")}>Suspend</button>}
                      {t.status === "suspended" && <button className="text-emerald-600 text-sm" onClick={() => setStatus(t, "active")}>Reactivate</button>}
                      <button className="text-indigo-600 text-sm" onClick={() => togglePublish(t)}>{t.published ? "Unpublish" : "Publish"}</button>
                      <button className="text-red-600 text-sm" onClick={() => remove(t)}>Delete</button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {showNew && (
        <Modal onClose={() => setShowNew(false)} title="New organization" >
          <form onSubmit={create} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Org name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Slug"><Input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="myorg" /></Field>
            </div>
            <Field label="Category">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="ngo">NGO</option><option value="business">Business</option>
                <option value="education">Education</option><option value="general">General</option>
              </Select>
            </Field>
            <Field label="Custom domain (optional)" hint="Leave empty for auto subdomain">
              <Input value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} />
            </Field>
            <div className="border-t border-slate-200 pt-4">
              <p className="text-sm font-medium text-slate-700 mb-3">Admin account</p>
              <div className="space-y-3">
                <Field label="Admin name"><Input required value={form.admin_name} onChange={(e) => setForm({ ...form, admin_name: e.target.value })} /></Field>
                <Field label="Email"><Input type="email" required value={form.admin_email} onChange={(e) => setForm({ ...form, admin_email: e.target.value })} /></Field>
                <Field label="Password"><Input type="password" required minLength={8} value={form.admin_password} onChange={(e) => setForm({ ...form, admin_password: e.target.value })} /></Field>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="secondary" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create"}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
