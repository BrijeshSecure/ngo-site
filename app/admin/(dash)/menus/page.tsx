"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Menu, MenuItem, Page } from "@/lib/types";
import { Button, Card, Empty, ErrorBox, Field, Input, Modal, PageHeader, Select, Spinner, Td, Th } from "@/components/admin/ui";

export default function MenusPage() {
  const [menus, setMenus] = useState<Menu[] | null>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [error, setError] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [editingItem, setEditingItem] = useState<{ menu: Menu; item?: MenuItem } | null>(null);
  const [form, setForm] = useState({ title: "", url: "", parent_id: "" });

  async function load() {
    try {
      const [m, p] = await Promise.all([
        api.get<Menu[]>("/admin/menus"),
        api.get<Page[]>("/admin/pages"),
      ]);
      setMenus(m);
      setPages(p);
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function createMenu(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.post("/admin/menus", { name: fd.get("name"), location: fd.get("location") });
    setShowNew(false);
    load();
  }

  async function saveItem(e: FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    const payload = {
      title: form.title,
      url: form.url,
      parent_id: form.parent_id ? Number(form.parent_id) : null,
    };
    if (editingItem.item) {
      await api.put(`/admin/menus/${editingItem.menu.id}/items/${editingItem.item.id}`, payload);
    } else {
      await api.post(`/admin/menus/${editingItem.menu.id}/items`, payload);
    }
    setEditingItem(null);
    load();
  }

  async function removeMenu(m: Menu) {
    if (!confirm(`Delete menu "${m.name}"?`)) return;
    await api.del(`/admin/menus/${m.id}`);
    load();
  }

  async function removeItem(m: Menu, item: MenuItem) {
    if (!confirm(`Delete "${item.title}"?`)) return;
    await api.del(`/admin/menus/${m.id}/items/${item.id}`);
    load();
  }

  const flatItems = (items: MenuItem[], depth = 0): MenuItem[] =>
    items.flatMap((i) => [{ ...i, _depth: depth } as MenuItem & { _depth: number }, ...flatItems(i.children || [], depth + 1)]);

  return (
    <div>
      <PageHeader title="Menus" subtitle="Header and footer navigation" actions={<Button onClick={() => setShowNew(true)}>+ New menu</Button>} />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {!menus ? <Spinner /> : menus.length === 0 ? <Empty message="No menus yet." /> : (
        <div className="space-y-6">
          {menus.map((m) => (
            <Card key={m.id} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-semibold">{m.name}</span>
                  <span className="text-xs text-slate-500 ml-2 uppercase">{m.location}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => { setForm({ title: "", url: "", parent_id: "" }); setEditingItem({ menu: m }); }}>+ Item</Button>
                  <Button variant="ghost" className="text-red-600" onClick={() => removeMenu(m)}>Delete</Button>
                </div>
              </div>
              {m.items.length === 0 ? (
                <p className="text-sm text-slate-500">No items. Add links to pages below.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {flatItems(m.items).map((item) => (
                    <li key={item.id} className="py-2 flex items-center gap-3 text-sm">
                      <span style={{ paddingLeft: (item as any)._depth * 20 }} className="flex-1">
                        {item.title} <span className="text-slate-400">→ {item.url}</span>
                      </span>
                      <button className="text-indigo-600" onClick={() => { setForm({ title: item.title, url: item.url, parent_id: item.parent_id?.toString() || "" }); setEditingItem({ menu: m, item }); }}>Edit</button>
                      <button className="text-red-600" onClick={() => removeItem(m, item)}>Delete</button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      )}

      {showNew && (
        <Modal onClose={() => setShowNew(false)} title="New menu">
          <form onSubmit={createMenu} className="space-y-4">
            <Field label="Name"><Input name="name" required placeholder="Main Menu" /></Field>
            <Field label="Location">
              <Select name="location" defaultValue="header">
                <option value="header">Header</option>
                <option value="footer">Footer</option>
              </Select>
            </Field>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="secondary" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button type="submit">Create</Button>
            </div>
          </form>
        </Modal>
      )}

      {editingItem && (
        <Modal onClose={() => setEditingItem(null)} title={editingItem.item ? "Edit menu item" : "Add menu item"}>
          <form onSubmit={saveItem} className="space-y-4">
            <Field label="Title"><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="URL" hint="Use /page-slug for internal pages, or a full https:// link">
              <Input required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} list="page-slugs" />
              <datalist id="page-slugs">
                <option value="/" />
                {pages.map((p) => <option key={p.id} value={`/${p.slug}`} />)}
              </datalist>
            </Field>
            <Field label="Parent item (for dropdown)">
              <Select value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })}>
                <option value="">— top level —</option>
                {editingItem.menu.items.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
              </Select>
            </Field>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="secondary" onClick={() => setEditingItem(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
