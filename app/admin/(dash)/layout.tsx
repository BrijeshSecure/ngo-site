"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/admin/AuthProvider";
import { Spinner } from "@/components/admin/ui";
import { SAAS_ENABLED } from "@/lib/config";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/pages", label: "Pages", icon: "📄" },
  { href: "/admin/menus", label: "Menus", icon: "🧭" },
  { href: "/admin/media", label: "Media", icon: "🖼️" },
  { href: "/admin/theme", label: "Theme & Branding", icon: "🎨" },
  { href: "/admin/content/blogs", label: "Blog", icon: "✍️" },
  { href: "/admin/content/campaigns", label: "Campaigns", icon: "🎯" },
  { href: "/admin/content/volunteers", label: "Volunteers", icon: "🤝" },
  { href: "/admin/content/donations", label: "Donations", icon: "💝" },
  { href: "/admin/content/events", label: "Events", icon: "📅" },
  { href: "/admin/content/team", label: "Team", icon: "👥" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
  { href: "/admin/domains", label: "Domains", icon: "🌐" },
  { href: "/admin/users", label: "Users", icon: "👤" },
  { href: "/admin/template", label: "Template & Publish", icon: "🚀" },
];

export default function DashLayout({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace("/admin/login");
  }, [loading, user, router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner label="Loading…" /></div>;
  if (!user) return null;

  const isSuper = user.role === "super_admin";
  const links = isSuper
    ? [
        { href: "/admin", label: "Overview", icon: "📊" },
        ...(SAAS_ENABLED ? [{ href: "/admin/super", label: "Tenants", icon: "🏢" }] : []),
      ]
    : NAV;

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="w-60 bg-slate-900 text-slate-200 flex flex-col fixed inset-y-0 z-20">
        <div className="px-5 py-5 border-b border-slate-800">
          <div className="font-bold text-white text-lg">Advyat</div>
          <div className="text-xs text-slate-400 truncate">{user.tenant?.name || "Super Admin"}</div>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          {links.map((l) => {
            const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-3 px-5 py-2.5 text-sm transition ${
                  active ? "bg-indigo-600/20 text-white border-r-2 border-indigo-400" : "hover:bg-slate-800"
                }`}
              >
                <span>{l.icon}</span> {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <div className="text-xs text-slate-400 mb-2 truncate">{user.name} · {user.email}</div>
          <button onClick={logout} className="text-sm text-slate-300 hover:text-white">Sign out</button>
        </div>
      </aside>
      <main className="flex-1 ml-60 p-8 max-w-6xl">{children}</main>
    </div>
  );
}
