<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    private function tenantId(Request $request): int
    {
        return (int) ($request->attributes->get('tenant_id') ?? $request->user()->tenant_id);
    }

    public function index(Request $request)
    {
        $q = User::query();
        if ($request->user()->isSuperAdmin() && $request->filled('tenant_id')) {
            $q->where('tenant_id', $request->tenant_id);
        } else {
            $q->where('tenant_id', $this->tenantId($request));
        }

        return response()->json($q->latest()->paginate(20));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => ['sometimes', Rule::in(['admin', 'editor'])],
        ]);

        $data['tenant_id'] = $this->tenantId($request);
        $data['role'] = $data['role'] ?? 'editor';

        $user = User::create($data);

        return response()->json($user->only('id', 'name', 'email', 'role', 'tenant_id'), 201);
    }

    public function update(Request $request, User $user)
    {
        $this->authorizeUser($request, $user);

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => ['sometimes', 'email', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => 'sometimes|string|min:8',
            'role' => ['sometimes', Rule::in(['admin', 'editor'])],
        ]);

        $user->update($data);

        return response()->json($user->fresh()->only('id', 'name', 'email', 'role', 'tenant_id'));
    }

    public function destroy(Request $request, User $user)
    {
        $this->authorizeUser($request, $user);
        abort_if($user->id === $request->user()->id, 422, 'Cannot delete your own account.');
        abort_if($user->isSuperAdmin(), 403);
        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }

    private function authorizeUser(Request $request, User $user): void
    {
        $tenantId = $this->tenantId($request);
        abort_unless($user->tenant_id === $tenantId && ! $user->isSuperAdmin(), 403);
    }
}
