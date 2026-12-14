"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Paginated } from "@/lib/types";
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Modal, PageHeader, Select, Spinner, Td, Th } from "@/components/admin/ui";

interface Member { id: number; name: string; email: string; role: string; }

export default function UsersPage() {
  const [users, setUsers] = useState<Paginated<Member> | null>(null);
  const [error, setError] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "editor" });

  async function load() {
    try {
      setUsers(await api.get<Paginated<Member>>("/admin/users"));
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function add(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post("/admin/users", form);
      setShowNew(false);
      setForm({ name: "", email: "", password: "", role: "editor" });
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function remove(u: Member) {
    if (!confirm(`Remove ${u.name}?`)) return;
    await api.del(`/admin/users/${u.id}`);
    load();
  }

  return (
    <div>
      <PageHeader title="Team members" subtitle="People who can manage this website" actions={<Button onClick={() => setShowNew(true)}>+ Add user</Button>} />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      <Card>
        {!users ? <Spinner /> : users.data.length === 0 ? <Empty /> : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr><Th>Name</Th><Th>Email</Th><Th>Role</Th><Th></Th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.data.map((u) => (
                <tr key={u.id}>
                  <Td className="font-medium">{u.name}</Td>
                  <Td>{u.email}</Td>
                  <Td><Badge color={u.role === "admin" ? "blue" : "slate"}>{u.role}</Badge></Td>
                  <Td className="text-right"><button className="text-red-600 text-sm" onClick={() => remove(u)}>Remove</button></Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {showNew && (
        <Modal onClose={() => setShowNew(false)} title="Add team member">
          <form onSubmit={add} className="space-y-4">
            <Field label="Name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Email"><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Password"><Input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
            <Field label="Role">
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="editor">Editor (content only)</option>
                <option value="admin">Admin (full access)</option>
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
