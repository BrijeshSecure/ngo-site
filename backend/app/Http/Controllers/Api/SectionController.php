<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\PageSection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class SectionController extends Controller
{
    private const TYPES = [
        'hero', 'image_slider', 'about', 'text_image', 'rich_text',
        'services_grid', 'features_grid', 'stats_counter', 'cta',
        'testimonials', 'team', 'gallery', 'video', 'faq',
        'blog_listing', 'campaign_listing', 'contact_form',
        'map_embed', 'logos', 'newsletter', 'buttons', 'divider',
        'html',
    ];

    public function index(Request $request, Page $page)
    {
        $this->authorizePage($request, $page);

        return response()->json($page->sections()->orderBy('sort')->get());
    }

    public function store(Request $request, Page $page)
    {
        $this->authorizePage($request, $page);

        $data = $this->validateSection($request);
        $data['tenant_id'] = $page->tenant_id;
        $data['page_id'] = $page->id;
        $data['sort'] = $page->sections()->max('sort') + 1;

        $section = PageSection::create($data);
        $this->bustCache($page->tenant_id);

        return response()->json($section, 201);
    }

    public function update(Request $request, Page $page, PageSection $section)
    {
        $this->authorizeSection($request, $page, $section);

        $data = $this->validateSection($request, partial: true);
        $section->update($data);
        $this->bustCache($page->tenant_id);

        return response()->json($section->fresh());
    }

    public function destroy(Request $request, Page $page, PageSection $section)
    {
        $this->authorizeSection($request, $page, $section);
        $section->delete();
        $this->bustCache($page->tenant_id);

        return response()->json(['message' => 'Section deleted.']);
    }

    public function reorder(Request $request, Page $page)
    {
        $this->authorizePage($request, $page);

        $data = $request->validate([
            'order' => 'required|array',
            'order.*' => 'integer|exists:page_sections,id',
        ]);

        foreach ($data['order'] as $i => $id) {
            PageSection::where('page_id', $page->id)->where('id', $id)->update(['sort' => $i]);
        }
        $this->bustCache($page->tenant_id);

        return response()->json(['message' => 'Sections reordered.']);
    }

    private function validateSection(Request $request, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'type' => [$req, Rule::in(self::TYPES)],
            'variant' => 'sometimes|string|max:50',
            'settings' => 'sometimes|array',
            'is_visible' => 'sometimes|boolean',
        ]);
    }

    private function bustCache(int $tenantId): void
    {
        Cache::forget("site:{$tenantId}");
        Cache::forget("site:{$tenantId}:preview");
    }

    private function tenantId(Request $request): int
    {
        return (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
    }

    private function authorizePage(Request $request, Page $page): void
    {
        abort_unless($page->tenant_id === $this->tenantId($request), 403);
    }

    private function authorizeSection(Request $request, Page $page, PageSection $section): void
    {
        abort_unless(
            $page->tenant_id === $this->tenantId($request) && $section->page_id === $page->id,
            403
        );
    }
}
