<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Resolves the current tenant for admin API requests.
 * Super admins may pass ?tenant_id= to act on a specific tenant.
 * Everyone else is locked to their own tenant_id.
 */
class ResolveTenant
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $tenantId = $user->tenant_id;

        if ($user->isSuperAdmin() && $request->filled('tenant_id')) {
            $tenantId = (int) $request->input('tenant_id');
        }

        if (! $tenantId) {
            return response()->json(['message' => 'No tenant associated with this account.'], 403);
        }

        $request->attributes->set('tenant_id', $tenantId);
        app()->instance('current_tenant_id', $tenantId);

        return $next($request);
    }
}
