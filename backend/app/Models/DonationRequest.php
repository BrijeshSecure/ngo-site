<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DonationRequest extends Model
{
    protected $fillable = ['tenant_id', 'donor_name', 'email', 'phone', 'amount', 'type', 'message', 'status'];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2'];
    }
}
