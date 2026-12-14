"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/admin/AuthProvider";
import { Button, Card, ErrorBox, Field, Input } from "@/components/admin/ui";
import { SAAS_ENABLED } from "@/lib/config";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
      router.push("/admin");
    } catch (err: any) {
      setError(err.message || "Login failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Advyat CMS</h1>
        <p className="text-slate-500 text-sm mb-6">Sign in to your dashboard</p>
        {error && <div className="mb-4"><ErrorBox message={error} /></div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Email">
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          <Field label="Password">
            <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        {SAAS_ENABLED && (
          <p className="text-sm text-slate-500 mt-4 text-center">
            New organization?{" "}
            <Link href="/admin/register" className="text-indigo-600 font-medium hover:underline">
              Register your NGO
            </Link>
          </p>
        )}
      </Card>
    </div>
  );
}
