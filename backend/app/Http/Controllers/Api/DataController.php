<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Models\Campaign;
use App\Models\DonationRequest;
use App\Models\Event;
use App\Models\TeamMember;
use App\Models\Volunteer;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Generic CRUD for tenant module data (blogs, campaigns, volunteers,
 * donation requests, events, team members). Resource whitelist keeps
 * this safe — no arbitrary model access.
 */
class DataController extends Controller
{
    private const MAP = [
        'blogs' => Blog::class,
        'campaigns' => Campaign::class,
        'volunteers' => Volunteer::class,
        'donations' => DonationRequest::class,
        'events' => Event::class,
        'team' => TeamMember::class,
    ];

    private function model(string $resource)
    {
        abort_unless(isset(self::MAP[$resource]), 404, 'Unknown module.');

        return app(self::MAP[$resource]);
    }

    private function bust(int $tenantId): void
    {
        \Illuminate\Support\Facades\Cache::forget("site:{$tenantId}");
        \Illuminate\Support\Facades\Cache::forget("site:{$tenantId}:preview");
    }

    private function tenantId(Request $request): int
    {
        return (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
    }

    public function index(Request $request, string $resource)
    {
        $model = $this->model($resource);
        $q = $model->newQuery()->where('tenant_id', $this->tenantId($request));

        if ($request->filled('status')) {
            $q->where('status', $request->status);
        }
        if ($request->filled('q')) {
            $q->where(function ($w) use ($request) {
                foreach (['title', 'name', 'donor_name', 'email'] as $col) {
                    $w->orWhere($col, 'like', '%'.$request->q.'%');
                }
            });
        }

        return response()->json($q->latest()->paginate(20));
    }

    public function store(Request $request, string $resource)
    {
        $model = $this->model($resource);
        $data = $request->validate($this->rules($resource));
        $data['tenant_id'] = $this->tenantId($request);

        if ($resource === 'blogs' && ! isset($data['slug'])) {
            $data['slug'] = Str::slug($data['title']);
        }
        if ($resource === 'campaigns' && ! isset($data['slug'])) {
            $data['slug'] = Str::slug($data['title']);
        }

        $row = $model->create($data);
        $this->bust($data['tenant_id']);

        return response()->json($row, 201);
    }

    public function update(Request $request, string $resource, int $id)
    {
        $model = $this->model($resource);
        $row = $model->newQuery()->where('tenant_id', $this->tenantId($request))->findOrFail($id);

        $row->update($request->validate($this->rules($resource, partial: true)));
        $this->bust($this->tenantId($request));

        return response()->json($row->fresh());
    }

    public function destroy(Request $request, string $resource, int $id)
    {
        $model = $this->model($resource);
        $model->newQuery()->where('tenant_id', $this->tenantId($request))->findOrFail($id)->delete();
        $this->bust($this->tenantId($request));

        return response()->json(['message' => 'Deleted.']);
    }

    private function rules(string $resource, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';

        return match ($resource) {
            'blogs' => [
                'title' => [$req, 'string', 'max:255'],
                'slug' => 'nullable|string|max:255',
                'body' => 'nullable|string',
                'cover_image' => 'nullable|string|max:500',
                'status' => 'sometimes|in:draft,published',
                'seo' => 'nullable|array',
            ],
            'campaigns' => [
                'title' => [$req, 'string', 'max:255'],
                'slug' => 'nullable|string|max:255',
                'description' => 'nullable|string',
                'image' => 'nullable|string|max:500',
                'goal_amount' => 'nullable|numeric|min:0',
                'raised_amount' => 'nullable|numeric|min:0',
                'status' => 'sometimes|in:active,completed,paused',
                'ends_at' => 'nullable|date',
            ],
            'volunteers' => [
                'name' => [$req, 'string', 'max:255'],
                'email' => 'nullable|email|max:255',
                'phone' => 'nullable|string|max:50',
                'interest' => 'nullable|string|max:255',
                'message' => 'nullable|string',
                'status' => 'sometimes|in:new,contacted,active,inactive',
            ],
            'donations' => [
                'donor_name' => [$req, 'string', 'max:255'],
                'email' => 'nullable|email|max:255',
                'phone' => 'nullable|string|max:50',
                'amount' => 'nullable|numeric|min:0',
                'type' => 'sometimes|in:general,food,clothes,books,toys,other',
                'message' => 'nullable|string',
                'status' => 'sometimes|in:new,acknowledged,completed',
            ],
            'events' => [
                'title' => [$req, 'string', 'max:255'],
                'description' => 'nullable|string',
                'location' => 'nullable|string|max:255',
                'starts_at' => 'nullable|date',
                'image' => 'nullable|string|max:500',
                'status' => 'sometimes|in:upcoming,ongoing,completed,cancelled',
            ],
            'team' => [
                'name' => [$req, 'string', 'max:255'],
                'role' => 'nullable|string|max:255',
                'bio' => 'nullable|string',
                'photo' => 'nullable|string|max:500',
                'sort' => 'sometimes|integer|min:0',
            ],
            default => [],
        };
    }
}
