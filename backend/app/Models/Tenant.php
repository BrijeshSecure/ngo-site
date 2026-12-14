<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Tenant extends Model
{
    protected $fillable = [
        'name', 'slug', 'category', 'status', 'template', 'plan',
        'maintenance_mode', 'published', 'settings',
    ];

    protected function casts(): array
    {
        return [
            'settings' => 'array',
            'maintenance_mode' => 'boolean',
            'published' => 'boolean',
        ];
    }

    public function domains()
    {
        return $this->hasMany(TenantDomain::class);
    }

    public function primaryDomain()
    {
        return $this->hasOne(TenantDomain::class)->where('is_primary', true);
    }

    public function settings()
    {
        return $this->hasMany(TenantSetting::class);
    }

    public function modules()
    {
        return $this->hasMany(TenantModule::class);
    }

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function pages()
    {
        return $this->hasMany(Page::class);
    }

    public function media()
    {
        return $this->hasMany(Media::class);
    }

    public function blogs()
    {
        return $this->hasMany(Blog::class);
    }

    public function campaigns()
    {
        return $this->hasMany(Campaign::class);
    }

    public function volunteers()
    {
        return $this->hasMany(Volunteer::class);
    }

    public function donationRequests()
    {
        return $this->hasMany(DonationRequest::class);
    }

    public function events()
    {
        return $this->hasMany(Event::class);
    }

    public function teamMembers()
    {
        return $this->hasMany(TeamMember::class);
    }

    public function menus()
    {
        return $this->hasMany(Menu::class);
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function setting(string $group, string $key, $default = null)
    {
        $row = $this->settings()->where('group', $group)->where('key', $key)->first();

        return $row ? $row->value : $default;
    }

    public function setSetting(string $group, string $key, $value): void
    {
        $this->settings()->updateOrCreate(
            ['group' => $group, 'key' => $key],
            ['value' => $value]
        );
    }

    public function moduleEnabled(string $module): bool
    {
        $row = $this->modules()->where('module', $module)->first();

        return $row ? (bool) $row->enabled : false;
    }
}
