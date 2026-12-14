"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { MEDIA_URL } from "@/lib/config";
import { MediaItem, Paginated } from "@/lib/types";
import { Button, Card, Empty, ErrorBox, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";

export default function MediaPage() {
  const [data, setData] = useState<Paginated<MediaItem> | null>(null);
  const [folders, setFolders] = useState<string[]>([]);
  const [folder, setFolder] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [newFolder, setNewFolder] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function load(page = 1) {
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (folder) params.set("folder", folder);
      if (q) params.set("q", q);
      setData(await api.get<Paginated<MediaItem>>(`/admin/media?${params}`));
      setFolders(await api.get<string[]>("/admin/media-folders"));
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => { load(); }, [folder]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    const files = fileRef.current?.files;
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      for (const f of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", f);
        if (newFolder) fd.append("folder", newFolder);
        await api.upload("/admin/media", fd);
      }
      if (fileRef.current) fileRef.current.value = "";
      setNewFolder("");
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function remove(m: MediaItem) {
    if (!confirm(`Delete "${m.name}"?`)) return;
    await api.del(`/admin/media/${m.id}`);
    load();
  }

  const mediaUrl = (path: string) => `${MEDIA_URL}/storage/${path}`;

  return (
    <div>
      <PageHeader title="Media library" subtitle="Upload and manage images, videos and documents" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      <Card className="p-5 mb-6">
        <form onSubmit={upload} className="flex flex-wrap items-end gap-3">
          <Field label="Files">
            <Input ref={fileRef} type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv" className="w-72" />
          </Field>
          <Field label="Folder (optional)">
            <Input value={newFolder} onChange={(e) => setNewFolder(e.target.value)} placeholder="e.g. gallery" className="w-40" list="folders" />
            <datalist id="folders">{folders.map((f) => <option key={f} value={f} />)}</datalist>
          </Field>
          <Button type="submit" disabled={uploading}>{uploading ? "Uploading…" : "Upload"}</Button>
        </form>
      </Card>

      <div className="flex gap-3 mb-4">
        <Input placeholder="Search files…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} className="max-w-xs" />
        <select value={folder} onChange={(e) => setFolder(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm">
          <option value="">All folders</option>
          {folders.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <Button variant="secondary" onClick={() => load()}>Search</Button>
      </div>

      {!data ? <Spinner /> : data.data.length === 0 ? <Empty message="No files yet. Upload your first image." /> : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data.data.map((m) => (
              <Card key={m.id} className="overflow-hidden group">
                <div className="aspect-square bg-slate-100 flex items-center justify-center overflow-hidden">
                  {m.mime.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mediaUrl(m.path)} alt={m.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl">📄</span>
                  )}
                </div>
                <div className="p-2">
                  <div className="text-xs truncate" title={m.name}>{m.name}</div>
                  <div className="flex justify-between items-center mt-1">
                    <button
                      className="text-xs text-indigo-600 hover:underline"
                      onClick={() => navigator.clipboard.writeText(mediaUrl(m.path))}
                    >
                      Copy URL
                    </button>
                    <button onClick={() => remove(m)} className="text-xs text-red-600">Delete</button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {data.last_page > 1 && (
            <div className="flex gap-2 mt-6 justify-center">
              {Array.from({ length: data.last_page }, (_, i) => i + 1).map((p) => (
                <Button key={p} variant={p === data.current_page ? "primary" : "secondary"} onClick={() => load(p)}>{p}</Button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
