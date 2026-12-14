<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\PageRevision;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PageController extends Controller
{
    private function tenantId(Request $request): int
    {
        return (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
    }

    public function index(Request $request)
    {
        $pages = Page::where('tenant_id', $this->tenantId($request))
            ->withCount('sections')
            ->orderBy('sort')
            ->orderBy('title')
            ->get();

        return response()->json($pages);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => [
                'nullable', 'string', 'max:255',
                Rule::unique('pages', 'slug')->where('tenant_id', $this->tenantId($request)),
            ],
            'status' => 'sometimes|in:draft,published',
            'seo' => 'nullable|array',
        ]);

        $data['tenant_id'] = $this->tenantId($request);
        $data['slug'] = $data['slug'] ?: Str::slug($data['title']);
        $data['sort'] = Page::where('tenant_id', $data['tenant_id'])->max('sort') + 1;

        $page = Page::create($data);
        $this->bustCache($data['tenant_id']);
        TenantController::logActivity($data['tenant_id'], $request->user()->id, 'page.created', ['page_id' => $page->id], $request->ip());

        return response()->json($page->load('sections'), 201);
    }

    public function show(Request $request, Page $page)
    {
        $this->authorizePage($request, $page);

        return response()->json($page->load('sections', 'revisions.author:id,name'));
    }

    public function update(Request $request, Page $page)
    {
        $this->authorizePage($request, $page);

        $data = $request->validate([
            'title' => 'sometimes|string|max:255',
            'slug' => [
                'sometimes', 'string', 'max:255',
                Rule::unique('pages', 'slug')->where('tenant_id', $page->tenant_id)->ignore($page->id),
            ],
            'status' => 'sometimes|in:draft,published',
            'sort' => 'sometimes|integer|min:0',
            'seo' => 'nullable|array',
        ]);

        if (isset($data['title']) && ! isset($data['slug']) && ! $page->wasChanged('slug')) {
            // keep slug stable unless explicitly changed
        }

        $page->update($data);
        $this->snapshot($page, $request->user()->id);
        $this->bustCache($page->tenant_id);

        return response()->json($page->fresh('sections'));
    }

    public function destroy(Request $request, Page $page)
    {
        $this->authorizePage($request, $page);
        $tid = $page->tenant_id;
        $page->delete();
        $this->bustCache($tid);

        return response()->json(['message' => 'Page deleted.']);
    }

    public function revisions(Request $request, Page $page)
    {
        $this->authorizePage($request, $page);

        return response()->json($page->revisions()->with('author:id,name')->limit(50)->get());
    }

    public function restoreRevision(Request $request, Page $page, PageRevision $revision)
    {
        $this->authorizePage($request, $page);
        abort_unless($revision->page_id === $page->id, 404);

        $data = $revision->data;
        $page->update([
            'title' => $data['title'] ?? $page->title,
            'seo' => $data['seo'] ?? $page->seo,
        ]);
        $page->sections()->delete();
        foreach ($data['sections'] ?? [] as $i => $s) {
            $page->sections()->create([
                'tenant_id' => $page->tenant_id,
                'type' => $s['type'],
                'variant' => $s['variant'] ?? 'default',
                'settings' => $s['settings'] ?? [],
                'is_visible' => $s['is_visible'] ?? true,
                'sort' => $i,
            ]);
        }

        return response()->json($page->fresh('sections'));
    }

    private function bustCache(int $tenantId): void
    {
        Cache::forget("site:{$tenantId}");
        Cache::forget("site:{$tenantId}:preview");
    }

    private function snapshot(Page $page, ?int $userId): void
    {
        PageRevision::create([
            'page_id' => $page->id,
            'data' => [
                'title' => $page->title,
                'seo' => $page->seo,
                'sections' => $page->sections()->get(['type', 'variant', 'settings', 'is_visible'])->toArray(),
            ],
            'created_by' => $userId,
        ]);
    }

    private function authorizePage(Request $request, Page $page): void
    {
        $tenantId = $this->tenantId($request);
        abort_unless($page->tenant_id === $tenantId, 403, 'Page belongs to another organization.');
    }
}
