<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SettingsController extends Controller
{
    public const GROUPS = ['general', 'theme', 'seo', 'social', 'contact', 'ngo'];

    private function tenant(Request $request): Tenant
    {
        $id = $request->attributes->get('tenant_id') ?? $request->user()->tenant_id;

        return Tenant::findOrFail($id);
    }

    public function show(Request $request, ?string $group = null)
    {
        $tenant = $this->tenant($request);

        if ($group) {
            abort_unless(in_array($group, self::GROUPS, true), 404);

            return response()->json(
                $tenant->settings()->where('group', $group)->pluck('value', 'key')
            );
        }

        $settings = [];
        foreach (self::GROUPS as $g) {
            $settings[$g] = $tenant->settings()->where('group', $g)->pluck('value', 'key');
        }

        return response()->json([
            'tenant' => $tenant->only(['id', 'name', 'slug', 'category', 'status', 'template', 'plan', 'published', 'maintenance_mode']),
            'settings' => $settings,
            'modules' => $tenant->modules()->get(['module', 'enabled']),
        ]);
    }

    public function update(Request $request, string $group)
    {
        abort_unless(in_array($group, self::GROUPS, true), 404);
        $tenant = $this->tenant($request);

        $data = $request->validate(['settings' => 'required|array', 'settings.*' => 'nullable']);

        foreach ($data['settings'] as $key => $value) {
            abort_unless(is_string($key) && strlen($key) <= 100, 422);
            $tenant->setSetting($group, $key, $value);
        }
        \Illuminate\Support\Facades\Cache::forget("site:{$tenant->id}");
        \Illuminate\Support\Facades\Cache::forget("site:{$tenant->id}:preview");

        TenantController::logActivity($tenant->id, $request->user()->id, 'settings.updated', ['group' => $group], $request->ip());

        return response()->json($tenant->settings()->where('group', $group)->pluck('value', 'key'));
    }
}
