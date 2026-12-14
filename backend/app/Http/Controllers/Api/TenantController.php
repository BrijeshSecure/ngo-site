<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Page;
use App\Models\Template;
use App\Models\Tenant;
use App\Models\TenantDomain;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class TenantController extends Controller
{
    // ---------- Super admin ----------

    public function index(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $q = Tenant::query()->with('primaryDomain', 'users:id,tenant_id,name,email,role');
        if ($request->filled('status')) {
            $q->where('status', $request->status);
        }
        if ($request->filled('q')) {
            $q->where(fn ($w) => $w->where('name', 'like', '%'.$request->q.'%')->orWhere('slug', 'like', '%'.$request->q.'%'));
        }

        return response()->json($q->latest()->paginate(20));
    }

    public function store(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:100|alpha_dash|unique:tenants,slug',
            'category' => 'required|in:ngo,business,education,general',
            'status' => 'sometimes|in:pending,active,suspended',
            'admin_name' => 'required|string|max:255',
            'admin_email' => 'required|email|unique:users,email',
            'admin_password' => 'required|string|min:8',
            'domain' => 'nullable|string|max:255',
        ]);

        $tenant = DB::transaction(function () use ($data) {
            $tenant = Tenant::create([
                'name' => $data['name'],
                'slug' => $data['slug'],
                'category' => $data['category'],
                'status' => $data['status'] ?? 'active',
                'template' => $data['category'] === 'ngo' ? 'ngo' : 'general',
            ]);

            TenantDomain::create([
                'tenant_id' => $tenant->id,
                'domain' => $data['domain'] ?? $tenant->slug.'.'.config('platform.base_domain', 'advyat.local'),
                'type' => isset($data['domain']) ? 'custom' : 'subdomain',
                'is_primary' => true,
                'verified' => true,
                'active' => true,
            ]);

            User::create([
                'tenant_id' => $tenant->id,
                'name' => $data['admin_name'],
                'email' => $data['admin_email'],
                'password' => $data['admin_password'],
                'role' => 'admin',
            ]);

            $this->applyTemplate($tenant, $tenant->template);

            return $tenant;
        });

        $this->log($request, 'tenant.created', ['tenant_id' => $tenant->id]);

        return response()->json($tenant->load('primaryDomain'), 201);
    }

    public function show(Request $request, Tenant $tenant)
    {
        $this->authorizeSuperAdmin($request);

        return response()->json($tenant->load('domains', 'users', 'modules', 'settings'));
    }

    public function update(Request $request, Tenant $tenant)
    {
        $this->authorizeSuperAdmin($request);

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'category' => 'sometimes|in:ngo,business,education,general',
            'plan' => 'sometimes|string|max:50',
            'maintenance_mode' => 'sometimes|boolean',
        ]);

        $tenant->update($data);

        return response()->json($tenant->fresh());
    }

    public function updateStatus(Request $request, Tenant $tenant)
    {
        $this->authorizeSuperAdmin($request);

        $data = $request->validate(['status' => 'required|in:pending,active,suspended']);
        $tenant->update(['status' => $data['status']]);
        $this->log($request, 'tenant.status_'.$data['status'], ['tenant_id' => $tenant->id]);

        return response()->json($tenant->fresh());
    }

    public function destroy(Request $request, Tenant $tenant)
    {
        $this->authorizeSuperAdmin($request);
        $tenant->delete();
        $this->log($request, 'tenant.deleted', ['tenant_id' => $tenant->id, 'name' => $tenant->name]);

        return response()->json(['message' => 'Tenant deleted.']);
    }

    // ---------- Public registration ----------

    public function register(Request $request)
    {
        $data = $request->validate([
            'org_name' => 'required|string|max:255',
            'slug' => 'required|string|max:100|alpha_dash|unique:tenants,slug',
            'category' => 'required|in:ngo,business,education,general',
            'admin_name' => 'required|string|max:255',
            'admin_email' => 'required|email|unique:users,email',
            'admin_password' => 'required|string|min:8|confirmed',
        ]);

        $tenant = DB::transaction(function () use ($data) {
            $tenant = Tenant::create([
                'name' => $data['org_name'],
                'slug' => $data['slug'],
                'category' => $data['category'],
                'status' => 'pending',
                'template' => $data['category'] === 'ngo' ? 'ngo' : 'general',
            ]);

            TenantDomain::create([
                'tenant_id' => $tenant->id,
                'domain' => $tenant->slug.'.'.config('platform.base_domain', 'advyat.local'),
                'type' => 'subdomain',
                'is_primary' => true,
                'verified' => false,
                'active' => false,
            ]);

            User::create([
                'tenant_id' => $tenant->id,
                'name' => $data['admin_name'],
                'email' => $data['admin_email'],
                'password' => $data['admin_password'],
                'role' => 'admin',
            ]);

            $this->applyTemplate($tenant, $tenant->template);

            return $tenant;
        });

        return response()->json([
            'message' => 'Registration submitted. Your site will go live after verification.',
            'slug' => $tenant->slug,
        ], 201);
    }

    // ---------- Org admin self-service ----------

    public function current(Request $request)
    {
        $tenantId = $request->attributes->get('tenant_id') ?? $request->user()->tenant_id;
        $tenant = Tenant::with('domains', 'modules', 'settings')->findOrFail($tenantId);

        return response()->json($tenant->setAttribute(
            'preview_token',
            app(PublicController::class)->previewToken($tenant)
        ));
    }

    public function updateCurrent(Request $request)
    {
        $tenant = Tenant::findOrFail($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'maintenance_mode' => 'sometimes|boolean',
            'published' => 'sometimes|boolean',
        ]);

        $tenant->update($data);

        return response()->json($tenant->fresh());
    }

    public function applyTemplateToCurrent(Request $request)
    {
        $tenant = Tenant::findOrFail($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);

        $data = $request->validate([
            'template' => ['required', Rule::exists('templates', 'slug')->where('is_active', true)],
        ]);

        // Keep existing content: only seed pages that don't already exist by slug.
        $this->applyTemplate($tenant, $data['template'], merge: true);
        $tenant->update(['template' => $data['template']]);

        return response()->json(['message' => 'Template applied.', 'template' => $data['template']]);
    }

    public function publish(Request $request, Tenant $tenant)
    {
        $this->authorizeTenantOrSuper($request, $tenant);
        $tenant->update(['published' => ! $tenant->published]);
        $this->log($request, $tenant->published ? 'site.published' : 'site.unpublished', ['tenant_id' => $tenant->id]);

        return response()->json(['published' => $tenant->published]);
    }

    // ---------- Templates ----------

    public function templates(Request $request)
    {
        return response()->json(Template::where('is_active', true)->get(['id', 'name', 'slug', 'category']));
    }

    // ---------- Helpers ----------

    public function applyTemplate(Tenant $tenant, string $slug, bool $merge = false): void
    {
        $template = Template::where('slug', $slug)->where('is_active', true)->first();
        if (! $template) {
            return;
        }

        $bp = $template->blueprint;

        foreach ($bp['pages'] ?? [] as $i => $pageData) {
            $existing = Page::where('tenant_id', $tenant->id)->where('slug', $pageData['slug'])->first();
            if ($existing && $merge) {
                continue;
            }

            $page = $existing ?: Page::create([
                'tenant_id' => $tenant->id,
                'title' => $pageData['title'],
                'slug' => $pageData['slug'],
                'status' => 'published',
                'sort' => $i,
                'seo' => $pageData['seo'] ?? null,
            ]);

            foreach ($pageData['sections'] ?? [] as $j => $s) {
                $page->sections()->create([
                    'tenant_id' => $tenant->id,
                    'type' => $s['type'],
                    'variant' => $s['variant'] ?? 'default',
                    'settings' => $s['settings'] ?? [],
                    'sort' => $j,
                ]);
            }
        }

        // Default header menu from blueprint
        if (! $merge || ! $tenant->pages()->exists()) {
            // menus handled by seeder/template blueprint below
        }
    }

    private function authorizeSuperAdmin(Request $request): void
    {
        abort_unless($request->user()?->isSuperAdmin(), 403, 'Super admin only.');
    }

    private function authorizeTenantOrSuper(Request $request, Tenant $tenant): void
    {
        $user = $request->user();
        abort_unless($user && ($user->isSuperAdmin() || $user->tenant_id === $tenant->id), 403);
    }

    public static function logActivity(?int $tenantId, ?int $userId, string $action, array $payload = [], ?string $ip = null): void
    {
        ActivityLog::create([
            'tenant_id' => $tenantId,
            'user_id' => $userId,
            'action' => $action,
            'payload' => $payload ?: null,
            'ip' => $ip,
        ]);
    }

    private function log(Request $request, string $action, array $payload = []): void
    {
        self::logActivity(
            $request->attributes->get('tenant_id') ?? $request->user()?->tenant_id,
            $request->user()?->id,
            $action,
            $payload,
            $request->ip()
        );
    }
}
