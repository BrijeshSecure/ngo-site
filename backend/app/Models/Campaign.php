<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Campaign extends Model
{
    protected $fillable = ['tenant_id', 'title', 'slug', 'description', 'image', 'goal_amount', 'raised_amount', 'status', 'ends_at'];

    protected function casts(): array
    {
        return ['ends_at' => 'date'];
    }
}
