"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { Paginated } from "@/lib/types";
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Modal, PageHeader, Select, Spinner, Td, Textarea, Th } from "@/components/admin/ui";

interface FieldDef {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "date" | "select" | "email" | "url";
  options?: string[];
  required?: boolean;
}

const RESOURCES: Record<string, { title: string; singular: string; fields: FieldDef[] }> = {
  blogs: {
    title: "Blog posts", singular: "post",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "slug", label: "Slug (auto if empty)" },
      { key: "body", label: "Content (HTML allowed)", type: "textarea" },
      { key: "cover_image", label: "Cover image URL" },
      { key: "status", label: "Status", type: "select", options: ["draft", "published"] },
    ],
  },
  campaigns: {
    title: "Campaigns", singular: "campaign",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "slug", label: "Slug (auto if empty)" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "image", label: "Image URL" },
      { key: "goal_amount", label: "Goal amount (₹)", type: "number" },
      { key: "raised_amount", label: "Raised amount (₹)", type: "number" },
      { key: "status", label: "Status", type: "select", options: ["active", "paused", "completed"] },
      { key: "ends_at", label: "Ends on", type: "date" },
    ],
  },
  volunteers: {
    title: "Volunteers", singular: "volunteer",
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "email", label: "Email", type: "email" },
      { key: "phone", label: "Phone" },
      { key: "interest", label: "Area of interest" },
      { key: "message", label: "Message", type: "textarea" },
      { key: "status", label: "Status", type: "select", options: ["new", "contacted", "active", "inactive"] },
    ],
  },
  donations: {
    title: "Donation enquiries", singular: "enquiry",
    fields: [
      { key: "donor_name", label: "Donor name", required: true },
      { key: "email", label: "Email", type: "email" },
      { key: "phone", label: "Phone" },
      { key: "amount", label: "Amount (₹)", type: "number" },
      { key: "type", label: "Type", type: "select", options: ["general", "food", "clothes", "books", "toys", "other"] },
      { key: "message", label: "Message", type: "textarea" },
      { key: "status", label: "Status", type: "select", options: ["new", "acknowledged", "completed"] },
    ],
  },
  events: {
    title: "Events", singular: "event",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "location", label: "Location" },
      { key: "starts_at", label: "Date & time", type: "date" },
      { key: "image", label: "Image URL" },
      { key: "status", label: "Status", type: "select", options: ["upcoming", "ongoing", "completed", "cancelled"] },
    ],
  },
  team: {
    title: "Team members", singular: "member",
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "role", label: "Role / designation" },
      { key: "bio", label: "Bio", type: "textarea" },
      { key: "photo", label: "Photo URL" },
      { key: "sort", label: "Sort order", type: "number" },
    ],
  },
};

const STATUS_COLORS: Record<string, "green" | "amber" | "red" | "blue" | "slate"> = {
  published: "green", active: "green", upcoming: "blue", new: "amber",
  draft: "slate", pending: "amber", paused: "amber", completed: "slate",
  contacted: "blue", acknowledged: "blue", suspended: "red", cancelled: "red",
};

export default function ContentPage() {
  const { resource } = useParams<{ resource: string }>();
  const cfg = RESOURCES[resource];
  const [data, setData] = useState<Paginated<any> | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<any | "new" | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});

  async function load() {
    try {
      setData(await api.get<Paginated<any>>(`/admin/data/${resource}`));
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => { if (cfg) load(); }, [resource]);

  function open(row: any | "new") {
    setEditing(row);
    const init: Record<string, any> = {};
    if (row !== "new") {
      for (const f of cfg!.fields) init[f.key] = row[f.key] ?? "";
    }
    setForm(init);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    const payload: Record<string, any> = {};
    for (const f of cfg!.fields) {
      let v = form[f.key];
      if (f.type === "number") v = v === "" || v == null ? null : Number(v);
      if (v !== "" && v !== undefined) payload[f.key] = v;
    }
    if (editing === "new") {
      await api.post(`/admin/data/${resource}`, payload);
    } else {
      await api.put(`/admin/data/${resource}/${editing.id}`, payload);
    }
    setEditing(null);
    load();
  }

  async function remove(row: any) {
    if (!confirm(`Delete "${row.title || row.name || row.donor_name}"?`)) return;
    await api.del(`/admin/data/${resource}/${row.id}`);
    load();
  }

  if (!cfg) return <ErrorBox message="Unknown module." />;

  const displayCols = ["title", "name", "donor_name", "email"].filter((c) => data?.data.some((r) => r[c]));
  const statusCol = data?.data.some((r) => r.status) ? "status" : null;

  return (
    <div>
      <PageHeader title={cfg.title} actions={<Button onClick={() => open("new")}>+ New {cfg.singular}</Button>} />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      <Card>
        {!data ? <Spinner /> : data.data.length === 0 ? <Empty message={`No ${cfg.title.toLowerCase()} yet.`} /> : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {displayCols.map((c) => <Th key={c}>{c.replace("_", " ")}</Th>)}
                {statusCol && <Th>Status</Th>}
                <Th></Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.data.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  {displayCols.map((c) => <Td key={c} className="font-medium">{row[c]}</Td>)}
                  {statusCol && <Td><Badge color={STATUS_COLORS[row.status] || "slate"}>{row.status}</Badge></Td>}
                  <Td className="text-right">
                    <button className="text-indigo-600 text-sm mr-3" onClick={() => open(row)}>Edit</button>
                    <button className="text-red-600 text-sm" onClick={() => remove(row)}>Delete</button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {editing && (
        <Modal onClose={() => setEditing(null)} title={editing === "new" ? `New ${cfg.singular}` : `Edit ${cfg.singular}`}>
          <form onSubmit={save} className="space-y-4">
            {cfg.fields.map((f) => (
              <Field key={f.key} label={f.label + (f.required ? " *" : "")}>
                {f.type === "textarea" ? (
                  <Textarea value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                ) : f.type === "select" ? (
                  <Select value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                    <option value="">—</option>
                    {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                  </Select>
                ) : (
                  <Input
                    type={f.type === "date" ? "date" : f.type || "text"}
                    required={f.required}
                    value={form[f.key] ?? ""}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                )}
              </Field>
            ))}
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
