<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Volunteer extends Model
{
    protected $fillable = ['tenant_id', 'name', 'email', 'phone', 'interest', 'message', 'status'];
}
