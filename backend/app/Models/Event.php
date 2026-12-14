<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = ['tenant_id', 'title', 'description', 'location', 'starts_at', 'image', 'status'];

    protected function casts(): array
    {
        return ['starts_at' => 'datetime'];
    }
}
