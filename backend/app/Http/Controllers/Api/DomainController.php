<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TenantDomain;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DomainController extends Controller
{
    private function tenantId(Request $request): int
    {
        return (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
    }

    public function index(Request $request)
    {
        return response()->json(
            TenantDomain::where('tenant_id', $this->tenantId($request))->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'domain' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]([a-z0-9\-\.]*[a-z0-9])?$/i', Rule::unique('tenant_domains', 'domain')],
            'type' => 'sometimes|in:subdomain,custom',
            'is_primary' => 'sometimes|boolean',
            'verified' => 'sometimes|boolean',
        ]);

        $data['tenant_id'] = $this->tenantId($request);

        if (! empty($data['is_primary'])) {
            TenantDomain::where('tenant_id', $data['tenant_id'])->update(['is_primary' => false]);
        }

        $domain = TenantDomain::create($data);

        return response()->json($domain, 201);
    }

    public function update(Request $request, TenantDomain $domain)
    {
        $this->authorizeDomain($request, $domain);

        $data = $request->validate([
            'is_primary' => 'sometimes|boolean',
            'active' => 'sometimes|boolean',
            'verified' => 'sometimes|boolean',
        ]);

        if (! empty($data['is_primary'])) {
            TenantDomain::where('tenant_id', $domain->tenant_id)->update(['is_primary' => false]);
        }

        $domain->update($data);

        return response()->json($domain->fresh());
    }

    public function destroy(Request $request, TenantDomain $domain)
    {
        $this->authorizeDomain($request, $domain);
        abort_if($domain->is_primary, 422, 'Cannot delete the primary domain.');
        $domain->delete();

        return response()->json(['message' => 'Domain removed.']);
    }

    private function authorizeDomain(Request $request, TenantDomain $domain): void
    {
        abort_unless($domain->tenant_id === $this->tenantId($request), 403);
    }
}
