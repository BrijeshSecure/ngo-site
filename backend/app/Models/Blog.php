<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Blog extends Model
{
    protected $fillable = ['tenant_id', 'title', 'slug', 'body', 'cover_image', 'status', 'published_at', 'seo'];

    protected function casts(): array
    {
        return ['seo' => 'array', 'published_at' => 'datetime'];
    }
}
