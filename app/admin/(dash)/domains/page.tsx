"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Modal, PageHeader, Select, Spinner, Td, Th } from "@/components/admin/ui";

interface Domain {
  id: number;
  domain: string;
  type: string;
  is_primary: boolean;
  verified: boolean;
  active: boolean;
  ssl_status: string;
}

export default function DomainsPage() {
  const [domains, setDomains] = useState<Domain[] | null>(null);
  const [error, setError] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ domain: "", type: "custom" });

  async function load() {
    try {
      setDomains(await api.get<Domain[]>("/admin/tenant/domains"));
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function add(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post("/admin/tenant/domains", form);
      setShowNew(false);
      setForm({ domain: "", type: "custom" });
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function toggle(d: Domain, field: "active" | "verified" | "is_primary") {
    await api.put(`/admin/tenant/domains/${d.id}`, { [field]: !d[field] });
    load();
  }

  async function remove(d: Domain) {
    if (!confirm(`Remove domain ${d.domain}?`)) return;
    await api.del(`/admin/tenant/domains/${d.id}`);
    load();
  }

  return (
    <div>
      <PageHeader title="Domains" subtitle="Subdomains and custom domains for your website" actions={<Button onClick={() => setShowNew(true)}>+ Add domain</Button>} />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      <Card>
        {!domains ? <Spinner /> : domains.length === 0 ? <Empty message="No domains configured." /> : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr><Th>Domain</Th><Th>Type</Th><Th>Primary</Th><Th>Verified</Th><Th>Active</Th><Th>SSL</Th><Th></Th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {domains.map((d) => (
                <tr key={d.id}>
                  <Td className="font-medium">{d.domain}</Td>
                  <Td>{d.type}</Td>
                  <Td><button onClick={() => toggle(d, "is_primary")}><Badge color={d.is_primary ? "blue" : "slate"}>{d.is_primary ? "yes" : "no"}</Badge></button></Td>
                  <Td><button onClick={() => toggle(d, "verified")}><Badge color={d.verified ? "green" : "amber"}>{d.verified ? "yes" : "pending"}</Badge></button></Td>
                  <Td><button onClick={() => toggle(d, "active")}><Badge color={d.active ? "green" : "red"}>{d.active ? "active" : "off"}</Badge></button></Td>
                  <Td className="text-xs text-slate-500">{d.ssl_status}</Td>
                  <Td className="text-right"><button className="text-red-600 text-sm" onClick={() => remove(d)}>Remove</button></Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <p className="text-sm text-slate-500 mt-4">
        Custom domains need a DNS record pointing to this server. Verification is manual for now — contact support to activate SSL.
      </p>

      {showNew && (
        <Modal onClose={() => setShowNew(false)} title="Add domain">
          <form onSubmit={add} className="space-y-4">
            <Field label="Domain" hint="e.g. www.yourorg.com or org.advyat.com">
              <Input required value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} />
            </Field>
            <Field label="Type">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="custom">Custom domain</option>
                <option value="subdomain">Subdomain</option>
              </Select>
            </Field>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="secondary" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button type="submit">Add</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
