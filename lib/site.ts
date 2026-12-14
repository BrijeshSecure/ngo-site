import { API_URL } from "./config";
import { SitePayload } from "./types";

export async function fetchSite(opts: {
  tenant?: string;
  host?: string;
  preview?: string;
}): Promise<SitePayload | null> {
  const params = new URLSearchParams();
  if (opts.tenant) params.set("tenant", opts.tenant);
  if (opts.preview) params.set("preview", opts.preview);

  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.host) headers["X-Tenant-Host"] = opts.host;

  try {
    const res = await fetch(`${API_URL}/public/site?${params}`, {
      headers,
      next: { revalidate: 15 },
    });
    if (!res.ok) return null;
    return (await res.json()) as SitePayload;
  } catch {
    return null;
  }
}
