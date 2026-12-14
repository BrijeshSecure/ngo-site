import type { MetadataRoute } from "next";
import { fetchSite } from "@/lib/site";
import { headers } from "next/headers";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "";
  const site = await fetchSite({ host });
  if (!site) return [];

  const base = site.tenant.domain ? `https://${site.tenant.domain}` : `http://${host}`;
  return site.pages
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${base}/${p.slug === "home" ? "" : p.slug}`,
      lastModified: new Date(),
    }));
}
