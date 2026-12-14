<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Models\Campaign;
use App\Models\DonationRequest;
use App\Models\Event;
use App\Models\Menu;
use App\Models\Page;
use App\Models\TeamMember;
use App\Models\Tenant;
use App\Models\TenantDomain;
use App\Models\Volunteer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class PublicController extends Controller
{
    /**
     * Resolve a tenant from the request and return the full public site payload.
     *
     * Resolution order:
     *  1. ?tenant=<slug>  (useful for local dev)
     *  2. X-Tenant-Host / host header exact match in tenant_domains
     *  3. First label of subdomain host (e.g. ngo1.advyat.com -> ngo1)
     */
    public function resolveTenant(Request $request): ?Tenant
    {
        // 1. Explicit slug (dev / preview)
        if ($request->filled('tenant')) {
            $tenant = Tenant::where('slug', $request->query('tenant'))->first();
            if ($tenant) {
                return $this->viewable($tenant, $request);
            }
        }

        $host = strtolower(preg_replace('/:\d+$/', '', $request->header('X-Tenant-Host') ?: $request->getHost()));

        // 2. Exact domain match
        $domain = TenantDomain::where('domain', $host)->where('active', true)->first();
        if ($domain) {
            return $this->viewable($domain->tenant, $request);
        }

        // 3. Subdomain label
        $base = config('platform.base_domain', 'advyat.local');
        if (str_ends_with($host, '.'.$base)) {
            $slug = Str::before($host, '.'.$base);
            if (! str_contains($slug, '.') && ! in_array($slug, config('platform.reserved_slugs'), true)) {
                $tenant = Tenant::where('slug', $slug)->first();
                if ($tenant) {
                    return $this->viewable($tenant, $request);
                }
            }
        }

        // 4. Local/dev fallback: use the configured default tenant, but only
        //    for local-style hosts so unknown real domains still 404.
        $bare = preg_replace('/:\d+$/', '', $host);
        $isLocal = in_array($bare, ['localhost', '127.0.0.1'], true)
            || str_ends_with($bare, '.local')
            || str_ends_with($bare, '.test');
        $default = $isLocal ? config('platform.default_tenant') : null;
        if ($default) {
            $tenant = Tenant::where('slug', $default)->first();
            if ($tenant) {
                return $this->viewable($tenant, $request);
            }
        }

        return null;
    }

    private function viewable(Tenant $tenant, Request $request): ?Tenant
    {
        // Draft preview via signed-ish token
        $previewToken = $this->previewToken($tenant);
        $isPreview = $request->query('preview') === $previewToken;

        if ($isPreview) {
            return $tenant;
        }

        if (! $tenant->isActive() || ! $tenant->published) {
            return null;
        }

        return $tenant;
    }

    public function previewToken(Tenant $tenant): string
    {
        return substr(hash_hmac('sha256', 'preview:'.$tenant->id, config('app.key')), 0, 24);
    }

    public function site(Request $request)
    {
        $tenant = $this->resolveTenant($request);
        if (! $tenant) {
            return response()->json(['message' => 'Site not found or not published.'], 404);
        }

        $preview = $request->query('preview') === $this->previewToken($tenant);
        $cacheKey = 'site:'.$tenant->id.($preview ? ':preview' : '');

        $payload = Cache::remember($cacheKey, 300, function () use ($tenant, $preview) {
            return $this->buildSitePayload($tenant, $preview);
        });

        return response()->json($payload);
    }

    public function page(Request $request, string $slug)
    {
        $tenant = $this->resolveTenant($request);
        if (! $tenant) {
            return response()->json(['message' => 'Site not found.'], 404);
        }

        $preview = $request->query('preview') === $this->previewToken($tenant);
        $status = $preview ? null : 'published';

        $page = Page::where('tenant_id', $tenant->id)
            ->where('slug', $slug)
            ->when($status, fn ($q) => $q->where('status', $status))
            ->with(['sections' => fn ($q) => $q->where('is_visible', true)->orderBy('sort')])
            ->first();

        if (! $page) {
            return response()->json(['message' => 'Page not found.'], 404);
        }

        return response()->json([
            'page' => $page,
            'tenant' => $this->tenantPayload($tenant),
        ]);
    }

    public function menus(Request $request)
    {
        $tenant = $this->resolveTenant($request);
        if (! $tenant) {
            return response()->json(['message' => 'Site not found.'], 404);
        }

        return response()->json(
            Menu::where('tenant_id', $tenant->id)->with('items.children')->get()
        );
    }

    // ---------- Public form submissions (volunteer / donation / contact) ----------

    public function volunteerSignup(Request $request)
    {
        $tenant = $this->resolveTenant($request);
        abort_unless($tenant, 404);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'interest' => 'nullable|string|max:255',
            'message' => 'nullable|string|max:5000',
        ]);

        $volunteer = Volunteer::create($data + ['tenant_id' => $tenant->id, 'status' => 'new']);

        return response()->json(['message' => 'Thank you! We will contact you soon.', 'id' => $volunteer->id], 201);
    }

    public function donationRequest(Request $request)
    {
        $tenant = $this->resolveTenant($request);
        abort_unless($tenant, 404);

        $data = $request->validate([
            'donor_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'amount' => 'nullable|numeric|min:0',
            'type' => 'nullable|in:general,food,clothes,books,toys,other',
            'message' => 'nullable|string|max:5000',
        ]);

        $donation = DonationRequest::create($data + ['tenant_id' => $tenant->id, 'status' => 'new']);

        return response()->json(['message' => 'Thank you for your support!', 'id' => $donation->id], 201);
    }

    // ---------- Payload builders ----------

    private function tenantPayload(Tenant $tenant): array
    {
        $settings = [];
        foreach (['general', 'theme', 'seo', 'social', 'contact', 'ngo'] as $g) {
            $settings[$g] = $tenant->settings()->where('group', $g)->pluck('value', 'key')->toArray();
        }

        $modules = $tenant->modules()->where('enabled', true)->pluck('module')->toArray();

        return [
            'id' => $tenant->id,
            'name' => $tenant->name,
            'slug' => $tenant->slug,
            'category' => $tenant->category,
            'template' => $tenant->template,
            'settings' => $settings,
            'modules' => $modules,
            'domain' => $tenant->primaryDomain?->domain,
        ];
    }

    private function buildSitePayload(Tenant $tenant, bool $preview): array
    {
        $pageQuery = Page::where('tenant_id', $tenant->id)
            ->when(! $preview, fn ($q) => $q->where('status', 'published'))
            ->with(['sections' => fn ($q) => $q->where('is_visible', true)->orderBy('sort')])
            ->orderBy('sort')
            ->get();

        $payload = [
            'tenant' => $this->tenantPayload($tenant),
            'menus' => Menu::where('tenant_id', $tenant->id)->with('items.children')->get(),
            'pages' => $pageQuery->map(fn ($p) => [
                'id' => $p->id,
                'title' => $p->title,
                'slug' => $p->slug,
                'seo' => $p->seo,
                'sections' => $p->sections,
            ]),
        ];

        // Module data — only if module enabled
        $modules = $tenant->modules()->where('enabled', true)->pluck('module')->all();
        $has = fn (string $m) => in_array($m, $modules, true);

        if ($has('campaigns')) {
            $payload['campaigns'] = Campaign::where('tenant_id', $tenant->id)->where('status', 'active')->latest()->limit(50)->get();
        }
        if ($has('events')) {
            $payload['events'] = Event::where('tenant_id', $tenant->id)->where('status', '!=', 'cancelled')->orderBy('starts_at')->limit(50)->get();
        }
        if ($has('team')) {
            $payload['team'] = TeamMember::where('tenant_id', $tenant->id)->orderBy('sort')->get();
        }
        if ($has('blog')) {
            $payload['blogs'] = Blog::where('tenant_id', $tenant->id)
                ->where('status', 'published')
                ->latest('published_at')
                ->limit(50)
                ->get();
        }

        return $payload;
    }

    public function sitemap(Request $request)
    {
        $tenant = $this->resolveTenant($request);
        if (! $tenant) {
            return response('', 404);
        }

        $pages = Page::where('tenant_id', $tenant->id)->where('status', 'published')->get(['slug', 'updated_at']);
        $base = $this->siteBaseUrl($request, $tenant);

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach ($pages as $p) {
            $xml .= '  <url><loc>'.$base.'/'.($p->slug === 'home' ? '' : $p->slug).'</loc>';
            $xml .= '<lastmod>'.$p->updated_at->toDateString().'</lastmod></url>'."\n";
        }
        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }

    private function siteBaseUrl(Request $request, Tenant $tenant): string
    {
        $proto = $request->header('X-Forwarded-Proto', 'http');
        $host = $tenant->primaryDomain?->domain ?? $request->getHost();

        return $proto.'://'.$host;
    }
}
