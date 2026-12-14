"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Page, Section } from "@/lib/types";
import { Badge, Button, Card, ErrorBox, Field, Input, Modal, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";

const SECTION_TYPES: { type: string; label: string }[] = [
  { type: "hero", label: "Hero banner" },
  { type: "image_slider", label: "Image slider" },
  { type: "about", label: "About section" },
  { type: "text_image", label: "Text with image" },
  { type: "rich_text", label: "Rich text" },
  { type: "services_grid", label: "Services / causes grid" },
  { type: "features_grid", label: "Features grid" },
  { type: "stats_counter", label: "Statistics counter" },
  { type: "cta", label: "Call to action" },
  { type: "testimonials", label: "Testimonials" },
  { type: "team", label: "Team members" },
  { type: "gallery", label: "Image gallery" },
  { type: "video", label: "Video" },
  { type: "faq", label: "FAQ accordion" },
  { type: "blog_listing", label: "Blog listing" },
  { type: "campaign_listing", label: "Campaign listing" },
  { type: "contact_form", label: "Contact / signup form" },
  { type: "map_embed", label: "Google Maps embed" },
  { type: "logos", label: "Partner logos" },
  { type: "newsletter", label: "Newsletter" },
  { type: "buttons", label: "Buttons & links" },
  { type: "divider", label: "Divider / spacing" },
  { type: "html", label: "Custom HTML" },
];

const TYPE_LABEL = Object.fromEntries(SECTION_TYPES.map((t) => [t.type, t.label]));

// Keys rendered as scalar text inputs; everything else falls back to JSON editor.
const TEXT_KEYS = new Set([
  "title", "subtitle", "text", "description", "label", "image", "photo",
  "button_label", "button_url", "secondary_label", "secondary_url",
  "align", "embed_url", "video_url", "form_type", "variant_hint",
]);
const LONG_KEYS = new Set(["content", "html", "bio", "message"]);

export default function PageEditor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [page, setPage] = useState<Page | null>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<Section | "new" | null>(null);
  const [draft, setDraft] = useState<Partial<Section>>({});

  async function load() {
    try {
      setPage(await api.get<Page>(`/admin/pages/${id}`));
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => { load(); }, [id]);

  async function saveMeta(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.put(`/admin/pages/${id}`, {
      title: fd.get("title"),
      slug: fd.get("slug"),
      status: fd.get("status"),
      seo: {
        title: fd.get("seo_title") || undefined,
        description: fd.get("seo_description") || undefined,
      },
    });
    setMsg("Saved.");
    setTimeout(() => setMsg(""), 2000);
    load();
  }

  async function move(section: Section, dir: -1 | 1) {
    const sections = [...(page!.sections || [])].sort((a, b) => a.sort - b.sort);
    const i = sections.findIndex((s) => s.id === section.id);
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    [sections[i], sections[j]] = [sections[j], sections[i]];
    await api.post(`/admin/pages/${id}/sections/reorder`, { order: sections.map((s) => s.id) });
    load();
  }

  async function duplicate(section: Section) {
    await api.post(`/admin/pages/${id}/sections`, {
      type: section.type,
      variant: section.variant,
      settings: section.settings,
      is_visible: section.is_visible,
    });
    load();
  }

  async function toggleVisible(section: Section) {
    await api.put(`/admin/pages/${id}/sections/${section.id}`, { is_visible: !section.is_visible });
    load();
  }

  async function removeSection(section: Section) {
    if (!confirm("Delete this section?")) return;
    await api.del(`/admin/pages/${id}/sections/${section.id}`);
    load();
  }

  function openEditor(s: Section | "new") {
    setEditing(s);
    setDraft(
      s === "new"
        ? { type: "rich_text", variant: "default", settings: {}, is_visible: true }
        : { ...s, settings: { ...(s.settings || {}) } }
    );
  }

  async function saveSection(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      type: draft.type,
      variant: draft.variant || "default",
      settings: draft.settings || {},
      is_visible: draft.is_visible ?? true,
    };
    if (editing === "new") {
      await api.post(`/admin/pages/${id}/sections`, payload);
    } else if (editing) {
      await api.put(`/admin/pages/${id}/sections/${editing.id}`, payload);
    }
    setEditing(null);
    load();
  }

  if (!page) return error ? <ErrorBox message={error} /> : <Spinner />;

  const sections = [...(page.sections || [])].sort((a, b) => a.sort - b.sort);

  return (
    <div>
      <PageHeader
        title={page.title}
        subtitle={`/${page.slug}`}
        actions={
          <>
            <Badge color={page.status === "published" ? "green" : "amber"}>{page.status}</Badge>
            <Button variant="secondary" onClick={async () => {
              const t: any = await api.get("/admin/tenant");
              window.open(`/?tenant=${t.slug}&preview=${t.preview_token}&page=${page.slug}`, "_blank");
            }}>Preview</Button>
          </>
        }
      />
      {msg && <div className="mb-4 text-sm text-emerald-600">{msg}</div>}

      <Card className="p-6 mb-6">
        <h2 className="font-semibold mb-4">Page settings</h2>
        <form onSubmit={saveMeta} className="grid md:grid-cols-2 gap-4">
          <Field label="Title"><Input name="title" defaultValue={page.title} required /></Field>
          <Field label="Slug (URL)"><Input name="slug" defaultValue={page.slug} pattern="[a-z0-9\-/]*" /></Field>
          <Field label="SEO title"><Input name="seo_title" defaultValue={page.seo?.title || ""} /></Field>
          <Field label="SEO description"><Input name="seo_description" defaultValue={page.seo?.description || ""} /></Field>
          <Field label="Status">
            <Select name="status" defaultValue={page.status}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </Select>
          </Field>
          <div className="flex items-end"><Button type="submit">Save page</Button></div>
        </form>
      </Card>

      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-slate-900">Sections ({sections.length})</h2>
        <Button onClick={() => openEditor("new")}>+ Add section</Button>
      </div>

      <div className="space-y-3">
        {sections.map((s, i) => (
          <Card key={s.id} className={`p-4 flex items-center gap-4 ${!s.is_visible ? "opacity-50" : ""}`}>
            <div className="flex flex-col gap-1">
              <button onClick={() => move(s, -1)} disabled={i === 0} className="text-slate-400 hover:text-slate-700 disabled:opacity-30">▲</button>
              <button onClick={() => move(s, 1)} disabled={i === sections.length - 1} className="text-slate-400 hover:text-slate-700 disabled:opacity-30">▼</button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-slate-900 truncate">{TYPE_LABEL[s.type] || s.type}</div>
              <div className="text-xs text-slate-500">{s.variant !== "default" ? s.variant : ""} {s.settings?.title ? `· ${s.settings.title}` : ""}</div>
            </div>
            <Badge color={s.is_visible ? "green" : "slate"}>{s.is_visible ? "visible" : "hidden"}</Badge>
            <div className="flex gap-1">
              <Button variant="ghost" onClick={() => toggleVisible(s)}>{s.is_visible ? "Hide" : "Show"}</Button>
              <Button variant="ghost" onClick={() => duplicate(s)}>Duplicate</Button>
              <Button variant="ghost" onClick={() => openEditor(s)}>Edit</Button>
              <Button variant="ghost" className="text-red-600" onClick={() => removeSection(s)}>Delete</Button>
            </div>
          </Card>
        ))}
        {sections.length === 0 && (
          <Card className="p-8 text-center text-slate-500">No sections yet. Add your first section.</Card>
        )}
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)} title={editing === "new" ? "Add section" : `Edit: ${TYPE_LABEL[(editing as Section).type] || ""}`}>
          <form onSubmit={saveSection} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Section type">
                <Select
                  value={draft.type}
                  onChange={(e) => setDraft({ ...draft, type: e.target.value, settings: {} })}
                  disabled={editing !== "new"}
                >
                  {SECTION_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
                </Select>
              </Field>
              <Field label="Layout variant">
                <Input value={draft.variant || "default"} onChange={(e) => setDraft({ ...draft, variant: e.target.value })} placeholder="default" />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!draft.is_visible} onChange={(e) => setDraft({ ...draft, is_visible: e.target.checked })} />
              Visible on site
            </label>
            <SectionSettingsEditor settings={draft.settings || {}} onChange={(s) => setDraft({ ...draft, settings: s })} />
            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit">{editing === "new" ? "Add section" : "Save section"}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function SectionSettingsEditor({ settings, onChange }: { settings: Record<string, any>; onChange: (s: Record<string, any>) => void }) {
  const [jsonDraft, setJsonDraft] = useState<Record<string, string>>({});
  const [jsonError, setJsonError] = useState("");

  function setKey(key: string, value: any) {
    onChange({ ...settings, [key]: value });
  }

  const keys = Object.keys(settings);

  return (
    <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
      {keys.length === 0 && <p className="text-sm text-slate-500">This section has no settings yet.</p>}
      {keys.map((key) => {
        const val = settings[key];
        const isObj = val !== null && typeof val === "object";

        if (isObj) {
          return (
            <div key={key}>
              <span className="block text-sm font-medium text-slate-700 mb-1">{key}</span>
              <Textarea
                rows={5}
                defaultValue={jsonDraft[key] ?? JSON.stringify(val, null, 2)}
                onChange={(e) => {
                  setJsonDraft({ ...jsonDraft, [key]: e.target.value });
                  setJsonError("");
                  try {
                    onChange({ ...settings, [key]: JSON.parse(e.target.value) });
                    setJsonError("");
                  } catch {
                    setJsonError(`${key}: invalid JSON`);
                  }
                }}
                className="font-mono text-xs"
              />
              {jsonError && <p className="text-xs text-red-600 mt-1">{jsonError}</p>}
            </div>
          );
        }

        if (LONG_KEYS.has(key)) {
          return (
            <Field key={key} label={key}>
              <Textarea value={val ?? ""} onChange={(e) => setKey(key, e.target.value)} />
            </Field>
          );
        }
        return (
          <Field key={key} label={key}>
            <Input value={val ?? ""} onChange={(e) => setKey(key, e.target.value)} />
          </Field>
        );
      })}
      <AddSettingKey settings={settings} onChange={onChange} />
    </div>
  );
}

function AddSettingKey({ settings, onChange }: { settings: Record<string, any>; onChange: (s: Record<string, any>) => void }) {
  const [key, setKey] = useState("");
  const [val, setVal] = useState("");
  return (
    <div className="flex gap-2 items-end border-t border-slate-200 pt-3">
      <Field label="Add setting">
        <Input placeholder="key_name" value={key} onChange={(e) => setKey(e.target.value)} className="w-36" />
      </Field>
      <Field label="Value (JSON or text)">
        <Input
          placeholder='"text" or {"a":1} or 5'
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="w-48"
        />
      </Field>
      <Button
        type="button"
        variant="secondary"
        onClick={() => {
          if (!key) return;
          let parsed: any = val;
          try { parsed = JSON.parse(val); } catch { /* keep string */ }
          onChange({ ...settings, [key]: parsed });
          setKey(""); setVal("");
        }}
      >
        Add
      </Button>
    </div>
  );
}
