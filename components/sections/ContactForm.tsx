"use client";

import { FormEvent, useState } from "react";
import { API_URL } from "@/lib/config";

export function ContactForm({ tenantSlug, host, formType }: { tenantSlug: string; host?: string; formType: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const fd = new FormData(e.currentTarget);
    const body: Record<string, string> = {};
    fd.forEach((v, k) => (body[k] = String(v)));

    const endpoint =
      formType === "volunteer" ? "volunteer-signup"
      : formType === "donation" ? "donation-request"
      : "volunteer-signup";

    try {
      const params = new URLSearchParams({ tenant: tenantSlug });
      const res = await fetch(`${API_URL}/public/${endpoint}?${params}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(
          formType === "donation"
            ? { donor_name: body.name, email: body.email, phone: body.phone, amount: body.amount ? Number(body.amount) : undefined, type: body.type || "general", message: body.message }
            : { name: body.name, email: body.email, phone: body.phone, interest: body.interest, message: body.message }
        ),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setStatus("done");
      setMessage(data.message || "Submitted!");
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message || "Something went wrong.");
    }
  }

  if (status === "done") {
    return <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-5 text-center font-medium">{message}</div>;
  }

  const input = "w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[var(--primary,#0f6b5c)]";

  return (
    <form onSubmit={onSubmit} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Name *</label>
        <input name="name" required className={input} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input name="email" type="email" className={input} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input name="phone" className={input} />
        </div>
      </div>
      {formType === "volunteer" && (
        <div>
          <label className="block text-sm font-medium mb-1">Area of interest</label>
          <input name="interest" className={input} placeholder="Teaching, events, admin…" />
        </div>
      )}
      {formType === "donation" && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Amount (₹)</label>
            <input name="amount" type="number" min="0" className={input} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select name="type" className={input} defaultValue="general">
              <option value="general">General donation</option>
              <option value="food">Food donation</option>
              <option value="clothes">Clothes donation</option>
              <option value="books">Books & toys</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">Message</label>
        <textarea name="message" rows={3} className={input} />
      </div>
      {status === "error" && <p className="text-sm text-red-600">{message}</p>}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full py-3 rounded-full font-semibold text-white disabled:opacity-60"
        style={{ background: "var(--primary, #0f6b5c)" }}
      >
        {status === "sending" ? "Sending…" : formType === "donation" ? "Send donation enquiry" : "Submit"}
      </button>
    </form>
  );
}
