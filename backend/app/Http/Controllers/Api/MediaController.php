<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    private const ALLOWED_MIMES = [
        'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml',
        'video/mp4', 'video/webm',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain', 'text/csv',
    ];

    private function tenantId(Request $request): int
    {
        return (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
    }

    public function index(Request $request)
    {
        $q = Media::where('tenant_id', $this->tenantId($request))->latest();
        if ($request->filled('folder')) {
            $q->where('folder', $request->folder);
        }
        if ($request->filled('q')) {
            $q->where('name', 'like', '%'.$request->q.'%');
        }

        return response()->json($q->paginate(48));
    }

    public function folders(Request $request)
    {
        $folders = Media::where('tenant_id', $this->tenantId($request))
            ->where('folder', '!=', '')
            ->distinct()
            ->pluck('folder');

        return response()->json($folders);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'file' => 'required|file|max:20480', // 20MB
            'folder' => 'nullable|string|max:255',
        ]);

        $file = $data['file'];
        abort_unless(in_array($file->getMimeType(), self::ALLOWED_MIMES, true), 422, 'File type not allowed.');

        $tenantId = $this->tenantId($request);
        $folder = $data['folder'] ?? '';
        $dir = 'tenants/'.$tenantId.($folder !== '' ? '/'.Str::slug($folder) : '');
        $path = $file->storeAs($dir, Str::uuid()->toString().'.'.$file->getClientOriginalExtension(), 'public');

        $media = Media::create([
            'tenant_id' => $tenantId,
            'name' => $file->getClientOriginalName(),
            'folder' => $folder,
            'disk' => 'public',
            'path' => $path,
            'mime' => $file->getMimeType(),
            'size' => $file->getSize(),
            'uploaded_by' => $request->user()->id,
        ]);

        return response()->json($media, 201);
    }

    public function destroy(Request $request, Media $media)
    {
        abort_unless($media->tenant_id === $this->tenantId($request), 403);
        Storage::disk('public')->delete($media->path);
        $media->delete();

        return response()->json(['message' => 'File deleted.']);
    }
}
