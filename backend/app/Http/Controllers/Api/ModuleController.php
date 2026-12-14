<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TenantModule;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ModuleController extends Controller
{
    public const AVAILABLE = [
        'blog', 'campaigns', 'volunteers', 'donations', 'events',
        'team', 'gallery', 'forms', 'members',
    ];

    private function tenantId(Request $request): int
    {
        return (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
    }

    public function index(Request $request)
    {
        $enabled = TenantModule::where('tenant_id', $this->tenantId($request))
            ->where('enabled', true)
            ->pluck('module');

        return response()->json([
            'available' => self::AVAILABLE,
            'enabled' => $enabled,
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'modules' => 'required|array',
            'modules.*.module' => ['required', Rule::in(self::AVAILABLE)],
            'modules.*.enabled' => 'required|boolean',
        ]);

        foreach ($data['modules'] as $m) {
            TenantModule::updateOrCreate(
                ['tenant_id' => $this->tenantId($request), 'module' => $m['module']],
                ['enabled' => $m['enabled']]
            );
        }

        return $this->index($request);
    }
}
