import { cookies, headers } from "next/headers";
import { fetchSite } from "./site";
import { SitePayload } from "./types";

export interface SiteContext {
  tenant?: string;
  host: string;
  preview?: string;
  pageOverride?: string;
}

/** Resolve tenant context from query params (legacy), cookies, or Host header. */
export async function getSiteContext(sp: Record<string, string | undefined>): Promise<SiteContext> {
  const h = await headers();
  const c = await cookies();
  const host = h.get("x-forwarded-host") || h.get("host") || "";

  return {
    tenant: sp.tenant || c.get("advyat_tenant")?.value,
    host,
    preview: sp.preview || c.get("advyat_preview")?.value,
    pageOverride: sp.page,
  };
}

export async function loadSite(sp: Record<string, string | undefined>): Promise<SitePayload | null> {
  const ctx = await getSiteContext(sp);
  return fetchSite({ tenant: ctx.tenant, host: ctx.host, preview: ctx.preview });
}
