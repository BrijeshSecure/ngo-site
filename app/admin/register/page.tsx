"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Button, Card, ErrorBox, Field, Input, Select } from "@/components/admin/ui";

export default function RegisterPage() {
  const [form, setForm] = useState({
    org_name: "", slug: "", category: "ngo",
    admin_name: "", admin_email: "", admin_password: "", admin_password_confirmation: "",
  });
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await api.post<{ message: string; slug: string }>("/tenants/register", form, false);
      setDone(res.message);
    } catch (err: any) {
      setError(err.message || "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
        <Card className="w-full max-w-md p-8 text-center">
          <h1 className="text-xl font-bold mb-2">Registration submitted</h1>
          <p className="text-slate-600 mb-4">{done}</p>
          <p className="text-sm text-slate-500 mb-6">
            Your subdomain will be <code className="bg-slate-100 px-1 rounded">{form.slug}.advyat.local</code> once approved.
          </p>
          <Link href="/admin/login" className="text-indigo-600 font-medium hover:underline">Go to sign in</Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-10">
      <Card className="w-full max-w-lg p-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Register your organization</h1>
        <p className="text-slate-500 text-sm mb-6">Free plan. Your site goes live after verification.</p>
        {error && <div className="mb-4"><ErrorBox message={error} /></div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Organization name">
            <Input required value={form.org_name} onChange={set("org_name")} placeholder="Umeed Foundation" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Subdomain slug" hint="e.g. umeed → umeed.advyat.com">
              <Input required value={form.slug} onChange={set("slug")} pattern="[a-z0-9\-]+" placeholder="umeed" />
            </Field>
            <Field label="Category">
              <Select value={form.category} onChange={set("category")}>
                <option value="ngo">NGO / Charity</option>
                <option value="business">Business</option>
                <option value="education">Education</option>
                <option value="general">General</option>
              </Select>
            </Field>
          </div>
          <Field label="Your name">
            <Input required value={form.admin_name} onChange={set("admin_name")} />
          </Field>
          <Field label="Email">
            <Input type="email" required value={form.admin_email} onChange={set("admin_email")} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Password">
              <Input type="password" required minLength={8} value={form.admin_password} onChange={set("admin_password")} />
            </Field>
            <Field label="Confirm password">
              <Input type="password" required minLength={8} value={form.admin_password_confirmation} onChange={set("admin_password_confirmation")} />
            </Field>
          </div>
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Submitting…" : "Submit registration"}</Button>
        </form>
        <p className="text-sm text-slate-500 mt-4 text-center">
          Already registered? <Link href="/admin/login" className="text-indigo-600 font-medium hover:underline">Sign in</Link>
        </p>
      </Card>
    </div>
  );
}
