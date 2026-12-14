<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Template extends Model
{
    protected $fillable = ['name', 'slug', 'category', 'blueprint', 'is_active'];

    protected function casts(): array
    {
        return [
            'blueprint' => 'array',
            'is_active' => 'boolean',
        ];
    }
}
