<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\MenuItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class MenuController extends Controller
{
    private function tenantId(Request $request): int
    {
        return (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
    }

    public function index(Request $request)
    {
        return response()->json(
            Menu::where('tenant_id', $this->tenantId($request))
                ->with('items.children')
                ->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'location' => 'required|in:header,footer',
        ]);
        $data['tenant_id'] = $this->tenantId($request);

        Cache::forget("site:".$this->tenantId($request)); Cache::forget("site:".$this->tenantId($request).":preview");
        return response()->json(Menu::create($data)->load('items'), 201);
    }

    public function update(Request $request, Menu $menu)
    {
        $this->authorizeMenu($request, $menu);
        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'location' => 'sometimes|in:header,footer',
        ]);
        $menu->update($data);
        $this->bust($menu->tenant_id);

        return response()->json($menu->fresh('items.children'));
    }

    public function destroy(Request $request, Menu $menu)
    {
        $this->authorizeMenu($request, $menu);
        $menu->delete();
        $this->bust($menu->tenant_id);

        return response()->json(['message' => 'Menu deleted.']);
    }

    public function storeItem(Request $request, Menu $menu)
    {
        $this->authorizeMenu($request, $menu);

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'url' => 'required|string|max:500',
            'parent_id' => ['nullable', Rule::exists('menu_items', 'id')->where('menu_id', $menu->id)],
            'sort' => 'sometimes|integer|min:0',
        ]);
        $data['menu_id'] = $menu->id;
        $data['sort'] = $data['sort'] ?? $menu->items()->max('sort') + 1;

        $item = MenuItem::create($data);
        $this->bust($menu->tenant_id);

        return response()->json($item, 201);
    }

    public function updateItem(Request $request, Menu $menu, MenuItem $item)
    {
        $this->authorizeMenu($request, $menu);
        abort_unless($item->menu_id === $menu->id, 404);

        $data = $request->validate([
            'title' => 'sometimes|string|max:255',
            'url' => 'sometimes|string|max:500',
            'parent_id' => ['nullable', Rule::exists('menu_items', 'id')->where('menu_id', $menu->id)],
            'sort' => 'sometimes|integer|min:0',
        ]);
        $item->update($data);
        $this->bust($menu->tenant_id);

        return response()->json($item->fresh());
    }

    public function destroyItem(Request $request, Menu $menu, MenuItem $item)
    {
        $this->authorizeMenu($request, $menu);
        abort_unless($item->menu_id === $menu->id, 404);
        $item->delete();
        $this->bust($menu->tenant_id);

        return response()->json(['message' => 'Item deleted.']);
    }

    private function bust(int $tenantId): void
    {
        Cache::forget("site:{$tenantId}");
        Cache::forget("site:{$tenantId}:preview");
    }

    private function authorizeMenu(Request $request, Menu $menu): void
    {
        abort_unless($menu->tenant_id === $this->tenantId($request), 403);
    }
}
