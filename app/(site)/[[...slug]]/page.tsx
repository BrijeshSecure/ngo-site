import { headers } from "next/headers";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSiteContext, loadSite } from "@/lib/site-context";
import { SitePayload } from "@/lib/types";
import { SiteShell } from "@/components/site/SiteShell";
import { renderSections } from "@/components/sections";

interface Props {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

function pickPage(site: SitePayload, path: string) {
  const norm = path === "" ? "home" : path.replace(/^\/+|\/+$/g, "");
  return (
    site.pages.find((p) => p.slug === norm) ||
    site.pages.find((p) => p.slug === "home") ||
    site.pages[0] ||
    null
  );
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const ctx = await getSiteContext(sp);
  const site = await loadSite(sp);
  if (!site) {
    const h = await headers();
    const bare = (h.get("x-forwarded-host") || h.get("host") || "").replace(/:\d+$/, "");
    if (["localhost", "127.0.0.1"].includes(bare)) return { title: "Advyat CMS" };
    return { title: "Not found" };
  }
  const path = ctx.pageOverride || (slug?.join("/") ?? "home");
  const page = pickPage(site, path);
  const seo = page?.seo || {};
  const desc = seo.description || site.tenant.settings?.seo?.default_description || site.tenant.name;
  const title = seo.title || page?.title || site.tenant.name;
  const url = site.tenant.domain ? `https://${site.tenant.domain}/${page?.slug === "home" ? "" : page?.slug}` : undefined;

  return {
    title,
    description: desc,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title,
      description: desc,
      images: seo.image ? [seo.image] : undefined,
      type: "website",
    },
  };
}

export default async function SitePage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const ctx = await getSiteContext(sp);
  const site = await loadSite(sp);

  if (!site) {
    const bare = ctx.host.replace(/:\d+$/, "");
    if (["localhost", "127.0.0.1"].includes(bare) && !slug?.length) {
      return <PlatformHome />;
    }
    notFound();
  }

  // Maintenance mode (non-preview)
  if (!ctx.preview) {
    const maint = (site.tenant.settings?.general as any)?.maintenance_mode;
    if (maint) {
      return (
        <SiteShell site={site}>
          <div className="max-w-xl mx-auto py-24 text-center">
            <h1 className="text-3xl font-bold mb-4">Under maintenance</h1>
            <p className="opacity-70">We will be back soon. Please check again later.</p>
          </div>
        </SiteShell>
      );
    }
  }

  const path = ctx.pageOverride || (slug?.join("/") ?? "home");
  const page = pickPage(site, path);
  if (!page) notFound();

  const requested = path === "" ? "home" : path.replace(/^\/+|\/+$/g, "");
  const exact = site.pages.find((p) => p.slug === requested);
  if (!exact && !ctx.pageOverride) notFound();

  return (
    <SiteShell site={site}>
      {renderSections(page.sections || [], { site, preview: ctx.preview })}
    </SiteShell>
  );
}

function PlatformHome() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
          <span className="font-bold text-xl text-indigo-700">Advyat CMS</span>
          <Link href="/admin/login" className="text-sm font-medium text-indigo-600 hover:underline">Admin login</Link>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-5 py-16">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Multi-tenant website platform</h1>
        <p className="text-lg text-slate-600 mb-10 max-w-2xl">
          NGOs, businesses and schools get their own website, subdomain, theme and CMS — no code needed.
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-semibold text-lg mb-2">Demo NGO site</h2>
            <p className="text-sm text-slate-500 mb-4">Umeed Foundation — seeded demo tenant.</p>
            <Link href="/?tenant=umeed" className="inline-block px-5 py-2.5 rounded-full bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
              View demo site
            </Link>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-semibold text-lg mb-2">Admin dashboard</h2>
            <p className="text-sm text-slate-500 mb-4">Manage pages, sections, theme, campaigns and more.</p>
            <Link href="/admin/login" className="inline-block px-5 py-2.5 rounded-full border border-indigo-600 text-indigo-600 text-sm font-medium hover:bg-indigo-50">
              Sign in
            </Link>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-10">
          Tenant sites resolve by subdomain (e.g. umeed.advyat.com). On localhost, append <code>?tenant=umeed</code> once — it is remembered automatically.
        </p>
      </main>
    </div>
  );
}
