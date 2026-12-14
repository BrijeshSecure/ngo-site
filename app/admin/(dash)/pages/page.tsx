"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { Page } from "@/lib/types";
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Modal, PageHeader, Spinner, Td, Th } from "@/components/admin/ui";

export default function PagesPage() {
  const [pages, setPages] = useState<Page[] | null>(null);
  const [error, setError] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setPages(await api.get<Page[]>("/admin/pages"));
    } catch (e: any) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const p = await api.post<Page>("/admin/pages", { title });
      setShowNew(false);
      setTitle("");
      window.location.href = `/admin/pages/${p.id}`;
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(p: Page) {
    await api.put(`/admin/pages/${p.id}`, { status: p.status === "published" ? "draft" : "published" });
    load();
  }

  async function remove(p: Page) {
    if (!confirm(`Delete page "${p.title}"? This cannot be undone.`)) return;
    await api.del(`/admin/pages/${p.id}`);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Pages"
        subtitle="Create and manage website pages"
        actions={<Button onClick={() => setShowNew(true)}>+ New page</Button>}
      />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      <Card>
        {!pages ? <Spinner /> : pages.length === 0 ? <Empty message="No pages yet. Create your first page." /> : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr><Th>Title</Th><Th>Slug</Th><Th>Sections</Th><Th>Status</Th><Th>Updated</Th><Th></Th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pages.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <Td className="font-medium"><Link href={`/admin/pages/${p.id}`} className="text-indigo-600 hover:underline">{p.title}</Link></Td>
                  <Td className="text-slate-500">/{p.slug}</Td>
                  <Td>{p.sections_count ?? 0}</Td>
                  <Td>
                    <button onClick={() => toggleStatus(p)}>
                      <Badge color={p.status === "published" ? "green" : "amber"}>{p.status}</Badge>
                    </button>
                  </Td>
                  <Td className="text-slate-400 text-xs">{new Date((p as any).updated_at).toLocaleDateString()}</Td>
                  <Td className="text-right">
                    <Link href={`/admin/pages/${p.id}`} className="text-indigo-600 text-sm mr-3">Edit</Link>
                    <button onClick={() => remove(p)} className="text-red-600 text-sm">Delete</button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {showNew && (
        <Modal onClose={() => setShowNew(false)} title="New page">
          <form onSubmit={create} className="space-y-4">
            <Field label="Page title">
              <Input autoFocus required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="About Us" />
            </Field>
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
