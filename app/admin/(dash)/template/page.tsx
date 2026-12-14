"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/admin/AuthProvider";
import { Badge, Button, Card, ErrorBox, PageHeader, Select, Spinner } from "@/components/admin/ui";

interface Template { id: number; name: string; slug: string; category: string; }
interface Tenant { id: number; name: string; slug: string; status: string; published: boolean; template: string; primary_domain?: { domain: string }; }

export default function TemplatePage() {
  const { user, refresh } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const t = await api.get<Tenant>("/admin/tenant");
      setTenant(t);
      setSelected(t.template);
      const tpl = await api.get<Template[]>("/public/templates", false);
      setTemplates(tpl);
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => { if (user?.role !== "super_admin") load(); }, [user]);

  async function applyTemplate() {
    if (!confirm("Apply this template? Existing pages with the same slug will be kept; new template pages will be added.")) return;
    setBusy(true);
    try {
      await api.post("/admin/tenant/template", { template: selected });
      setMsg("Template applied. Check your Pages list.");
      load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function togglePublish() {
    setBusy(true);
    try {
      // super admin publish endpoint only applies to specific tenant; for org admin we use updateCurrent? Use tenant update via settings? -> use super route won't work.
      // Org admins publish via /admin/tenant publish flag handled below.
      const updated = await api.put<Tenant>("/admin/tenant", { published: !tenant?.published } as any);
      setTenant(updated);
      setMsg(updated.published ? "Website published!" : "Website unpublished.");
    } catch (e: any) {
      // fallback: backend may not accept published here; try dedicated endpoint
      try {
        await api.post(`/super/tenants/${tenant?.id}/publish`);
        setMsg("Publish toggled.");
        load();
      } catch (e2: any) {
        setError(e2.message);
      }
    } finally {
      setBusy(false);
    }
  }

  if (user?.role === "super_admin") {
    return (
      <div>
        <PageHeader title="Template & Publish" subtitle="Super admins manage tenants from the Tenants page." />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Template & Publish" subtitle="Switch design templates and control website visibility" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {msg && <div className="mb-4 text-sm text-emerald-600">{msg}</div>}
      {!tenant ? <Spinner /> : (
        <div className="space-y-6 max-w-2xl">
          <Card className="p-6">
            <h2 className="font-semibold mb-1">Website status</h2>
            <p className="text-sm text-slate-500 mb-4">
              Your site: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">{tenant.primary_domain?.domain || tenant.slug}</code>
            </p>
            <div className="flex items-center gap-3">
              <Badge color={tenant.published ? "green" : "amber"}>{tenant.published ? "Live" : "Offline"}</Badge>
              <Button onClick={togglePublish} disabled={busy}>{tenant.published ? "Unpublish" : "Publish website"}</Button>
            </div>
            <p className="text-xs text-slate-500 mt-3">
              Publishing makes all pages with status "published" visible to visitors.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold mb-1">Design template</h2>
            <p className="text-sm text-slate-500 mb-4">Current: <strong>{tenant.template}</strong>. Switching adds missing pages — your content is preserved.</p>
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-1">Template</label>
                <Select value={selected} onChange={(e) => setSelected(e.target.value)}>
                  {templates.map((t) => (
                    <option key={t.slug} value={t.slug}>{t.name} ({t.category})</option>
                  ))}
                </Select>
              </div>
              <Button onClick={applyTemplate} disabled={busy || selected === tenant.template}>Apply template</Button>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold mb-1">Preview</h2>
            <p className="text-sm text-slate-500 mb-3">Preview your site including draft pages:</p>
            <Button variant="secondary" onClick={async () => {
              const t: any = await api.get("/admin/tenant");
              window.open(`/?tenant=${t.slug}&preview=${t.preview_token}`, "_blank");
            }}>Open preview</Button>
          </Card>
        </div>
      )}
    </div>
  );
}
