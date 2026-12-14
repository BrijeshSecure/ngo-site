<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Tenant;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $tenantId = (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
        $tenant = Tenant::findOrFail($tenantId);

        $counts = [
            'pages' => $tenant->pages()->count(),
            'published_pages' => $tenant->pages()->where('status', 'published')->count(),
            'media' => $tenant->media()->count(),
            'blogs' => $tenant->blogs()->count(),
            'campaigns' => $tenant->campaigns()->count(),
            'volunteers' => $tenant->volunteers()->count(),
            'donations' => $tenant->donationRequests()->count(),
            'events' => $tenant->events()->count(),
            'team_members' => $tenant->teamMembers()->count(),
            'users' => $tenant->users()->count(),
        ];

        $recentLogs = ActivityLog::where('tenant_id', $tenantId)->latest()->limit(15)->get();

        return response()->json([
            'tenant' => $tenant->only(['id', 'name', 'slug', 'status', 'published', 'category', 'template']),
            'counts' => $counts,
            'recent_activity' => $recentLogs,
        ]);
    }

    public function platformStats(Request $request)
    {
        abort_unless($request->user()?->isSuperAdmin(), 403);

        return response()->json([
            'tenants_total' => Tenant::count(),
            'tenants_active' => Tenant::where('status', 'active')->count(),
            'tenants_pending' => Tenant::where('status', 'pending')->count(),
            'tenants_suspended' => Tenant::where('status', 'suspended')->count(),
            'users_total' => \App\Models\User::count(),
            'pages_total' => \App\Models\Page::count(),
        ]);
    }
}
