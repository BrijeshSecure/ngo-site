"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button, Card, ErrorBox, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";

interface SettingsData {
  settings: Record<string, Record<string, any>>;
}

const GROUPS: { key: string; title: string; fields: { key: string; label: string; type?: string }[] }[] = [
  {
    key: "theme", title: "Theme & Branding",
    fields: [
      { key: "primary_color", label: "Primary color", type: "color" },
      { key: "secondary_color", label: "Secondary color", type: "color" },
      { key: "accent_color", label: "Accent color", type: "color" },
      { key: "background_color", label: "Background color", type: "color" },
      { key: "text_color", label: "Text color", type: "color" },
      { key: "font_heading", label: "Heading font" },
      { key: "font_body", label: "Body font" },
      { key: "logo_url", label: "Logo URL (media library)" },
      { key: "favicon_url", label: "Favicon URL" },
      { key: "copyright_text", label: "Footer copyright text" },
      { key: "credit_text", label: "Branding credit (e.g. Powered by Advyat)" },
    ],
  },
  {
    key: "general", title: "General",
    fields: [
      { key: "tagline", label: "Tagline" },
      { key: "org_name", label: "Display name (override)" },
    ],
  },
  {
    key: "contact", title: "Contact details",
    fields: [
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "address", label: "Address" },
      { key: "whatsapp", label: "WhatsApp number" },
    ],
  },
  {
    key: "social", title: "Social media",
    fields: [
      { key: "facebook", label: "Facebook URL" },
      { key: "instagram", label: "Instagram URL" },
      { key: "twitter", label: "X / Twitter URL" },
      { key: "youtube", label: "YouTube URL" },
      { key: "linkedin", label: "LinkedIn URL" },
    ],
  },
  {
    key: "seo", title: "SEO & Analytics",
    fields: [
      { key: "default_description", label: "Default meta description" },
      { key: "google_analytics_id", label: "Google Analytics ID (G-XXXX)" },
      { key: "ms_clarity_id", label: "Microsoft Clarity ID" },
      { key: "robots_extra", label: "Extra robots.txt rules" },
    ],
  },
  {
    key: "ngo", title: "NGO settings",
    fields: [
      { key: "upi_id", label: "Verified UPI ID (donations go directly here)" },
      { key: "registration_number", label: "NGO registration number" },
      { key: "section_80g", label: "80G / 12A registration" },
    ],
  },
];

export default function ThemePage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Record<string, any>>>({});
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    api.get<SettingsData>("/admin/settings").then((d) => {
      setData(d);
      const init: Record<string, Record<string, any>> = {};
      for (const g of GROUPS) init[g.key] = { ...(d.settings[g.key] || {}) };
      setDrafts(init);
    }).catch((e) => setError(e.message));
  }, []);

  async function save(group: string) {
    try {
      await api.put(`/admin/settings/${group}`, { settings: drafts[group] || {} });
      setSaved(group);
      setTimeout(() => setSaved(""), 2000);
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (!data) return error ? <ErrorBox message={error} /> : <Spinner />;

  return (
    <div>
      <PageHeader title="Theme & Branding" subtitle="Colors, fonts, contact info, social links and SEO — all tenant-specific" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      <div className="space-y-6">
        {GROUPS.map((g) => (
          <Card key={g.key} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900">{g.title}</h2>
              <Button onClick={() => save(g.key)}>{saved === g.key ? "Saved ✓" : "Save"}</Button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {g.fields.map((f) => (
                <Field key={f.key} label={f.label}>
                  <Input
                    type={f.type === "color" ? "color" : "text"}
                    value={drafts[g.key]?.[f.key] ?? ""}
                    onChange={(e) => setDrafts({ ...drafts, [g.key]: { ...drafts[g.key], [f.key]: e.target.value } })}
                    className={f.type === "color" ? "h-10 w-24 p-1" : ""}
                  />
                </Field>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
