<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    protected $fillable = ['tenant_id', 'name', 'role', 'bio', 'photo', 'sort'];
}
