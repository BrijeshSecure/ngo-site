"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/admin/AuthProvider";
import { Badge, Card, PageHeader, Spinner } from "@/components/admin/ui";

interface Stats {
  tenant: { id: number; name: string; slug: string; status: string; published: boolean; category: string };
  counts: Record<string, number>;
  recent_activity: { id: number; action: string; created_at: string }[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [platform, setPlatform] = useState<any>(null);

  useEffect(() => {
    if (user?.role === "super_admin") {
      api.get("/super/stats", true).then(setPlatform).catch(() => {});
    } else {
      api.get<Stats>("/admin/dashboard").then(setStats).catch(() => {});
    }
  }, [user]);

  if (user?.role === "super_admin") {
    return (
      <div>
        <PageHeader title="Platform overview" subtitle="All organizations on Advyat CMS" />
        {!platform ? <Spinner /> : (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              ["Total tenants", platform.tenants_total],
              ["Active", platform.tenants_active],
              ["Pending", platform.tenants_pending],
              ["Suspended", platform.tenants_suspended],
              ["Users", platform.users_total],
            ].map(([label, val]) => (
              <Card key={label as string} className="p-5">
                <div className="text-3xl font-bold text-slate-900">{val as number}</div>
                <div className="text-sm text-slate-500">{label}</div>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!stats) return <Spinner />;

  const cards: [string, number][] = [
    ["Pages", stats.counts.pages],
    ["Published pages", stats.counts.published_pages],
    ["Media files", stats.counts.media],
    ["Blog posts", stats.counts.blogs],
    ["Campaigns", stats.counts.campaigns],
    ["Volunteers", stats.counts.volunteers],
    ["Donation enquiries", stats.counts.donations],
    ["Events", stats.counts.events],
    ["Team members", stats.counts.team_members],
    ["Users", stats.counts.users],
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome, ${stats.tenant.name}`}
        subtitle={`${stats.tenant.category} · template: ${stats.tenant.template}`}
        actions={
          <>
            <Badge color={stats.tenant.published ? "green" : "amber"}>
              {stats.tenant.published ? "Website live" : "Not published"}
            </Badge>
            <Badge color={stats.tenant.status === "active" ? "green" : stats.tenant.status === "pending" ? "amber" : "red"}>
              {stats.tenant.status}
            </Badge>
          </>
        }
      />
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {cards.map(([label, val]) => (
          <Card key={label} className="p-5">
            <div className="text-3xl font-bold text-slate-900">{val}</div>
            <div className="text-sm text-slate-500">{label}</div>
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Recent activity</h2>
        {stats.recent_activity.length === 0 && <p className="text-sm text-slate-500">No activity yet.</p>}
        <ul className="divide-y divide-slate-100">
          {stats.recent_activity.map((a) => (
            <li key={a.id} className="py-2 text-sm flex justify-between">
              <span className="text-slate-700">{a.action}</span>
              <span className="text-slate-400 text-xs">{new Date(a.created_at).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
