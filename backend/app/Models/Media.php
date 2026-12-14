<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Media extends Model
{
    protected $fillable = ['tenant_id', 'name', 'folder', 'disk', 'path', 'mime', 'size', 'uploaded_by'];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function url(): string
    {
        return '/storage/'.$this->path;
    }
}
