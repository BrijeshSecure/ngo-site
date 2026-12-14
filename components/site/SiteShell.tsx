import Link from "next/link";
import type { CSSProperties } from "react";
import { SitePayload } from "@/lib/types";
import { mediaUrl } from "@/components/sections";

function themeVars(site: SitePayload): CSSProperties {
  const t = site.tenant.settings?.theme || {};
  const c = site.tenant.settings?.contact || {};
  return {
    "--primary": t.primary_color || "#0f6b5c",
    "--secondary": t.secondary_color || "#ffb400",
    "--accent": t.accent_color || "#ffb400",
    "--bg": t.background_color || "#f8faf8",
    "--ink": t.text_color || "#17324d",
    "--head": t.font_heading || "system-ui",
    "--body": t.font_body || "system-ui",
  } as CSSProperties;
}

function headerMenu(site: SitePayload) {
  return site.menus?.find((m) => m.location === "header");
}

function footerMenu(site: SitePayload) {
  return site.menus?.find((m) => m.location === "footer");
}

export function SiteShell({ site, children }: { site: SitePayload; children: React.ReactNode }) {
  const s = site.tenant.settings || {};
  const contact = s.contact || {};
  const social = s.social || {};
  const theme = s.theme || {};
  const seo = s.seo || {};
  const header = headerMenu(site);
  const footer = footerMenu(site);
  const orgName = s.general?.org_name || site.tenant.name;

  return (
    <div style={themeVars(site)} className="min-h-screen flex flex-col" >
      <header className="sticky top-0 z-40 backdrop-blur bg-white/90 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl" style={{ color: "var(--primary)" }}>
            {theme.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaUrl(theme.logo_url)} alt={orgName} className="h-9 w-auto" />
            ) : (
              orgName
            )}
          </Link>
          <nav className="hidden md:flex gap-6 text-sm font-medium">
            {(header?.items || []).map((item) => (
              <div key={item.id} className="relative group">
                <Link href={item.url} className="hover:opacity-70">
                  {item.title}
                </Link>
                {item.children && item.children.length > 0 && (
                  <div className="absolute left-0 top-full hidden group-hover:block bg-white shadow-lg rounded-lg py-2 min-w-40 border border-slate-100">
                    {item.children.map((c) => (
                      <Link key={c.id} href={c.url} className="block px-4 py-2 text-sm hover:bg-slate-50">
                        {c.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <MobileNav items={header?.items || []} />
        </div>
      </header>

      <main className="flex-1" style={{ background: "var(--bg, #f8faf8)" }}>{children}</main>

      <footer className="text-white" style={{ background: "var(--ink, #17324d)" }}>
        <div className="max-w-6xl mx-auto px-5 py-12 grid md:grid-cols-3 gap-8">
          <div>
            <div className="font-bold text-lg mb-2">{orgName}</div>
            {s.general?.tagline && <p className="text-sm opacity-80">{s.general.tagline}</p>}
            <div className="flex gap-3 mt-4">
              {Object.entries(social).filter(([, v]) => v).map(([k, v]) => (
                <a key={k} href={String(v)} target="_blank" rel="noreferrer" className="text-sm opacity-80 hover:opacity-100 capitalize">
                  {k}
                </a>
              ))}
            </div>
          </div>
          <div>
            <div className="font-semibold mb-2">Quick links</div>
            <ul className="space-y-1 text-sm opacity-80">
              {(footer?.items || header?.items || []).slice(0, 6).map((i) => (
                <li key={i.id}><Link href={i.url} className="hover:opacity-100">{i.title}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2">Contact</div>
            <p className="text-sm opacity-80 space-y-1">
              {contact.address && <span className="block">{contact.address}</span>}
              {contact.email && <a href={`mailto:${contact.email}`} className="block hover:opacity-100">{contact.email}</a>}
              {contact.phone && <a href={`tel:${contact.phone}`} className="block hover:opacity-100">{contact.phone}</a>}
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs opacity-60">
          © {new Date().getFullYear()} {orgName}. {theme.copyright_text || ""} {theme.credit_text || "Powered by Advyat CMS"}
        </div>
      </footer>

      {seo.google_analytics_id && (
        <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${seo.google_analytics_id}`} />
          <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${seo.google_analytics_id}');` }} />
        </>
      )}
    </div>
  );
}

function MobileNav({ items }: { items: any[] }) {
  return (
    <details className="md:hidden relative">
      <summary className="cursor-pointer list-none px-3 py-1 rounded-lg border border-slate-300 text-sm font-medium">
        Menu
      </summary>
      <div className="absolute right-0 top-full mt-2 bg-white shadow-lg rounded-lg py-2 min-w-48 border border-slate-100 z-50">
        {items.map((i) => (
          <Link key={i.id} href={i.url} className="block px-4 py-2 text-sm hover:bg-slate-50">
            {i.title}
          </Link>
        ))}
      </div>
    </details>
  );
}
