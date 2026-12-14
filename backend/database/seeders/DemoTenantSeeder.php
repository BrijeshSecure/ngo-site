<?php

namespace Database\Seeders;

use App\Models\Blog;
use App\Models\Campaign;
use App\Models\Menu;
use App\Models\MenuItem;
use App\Models\TeamMember;
use App\Models\Tenant;
use App\Models\TenantDomain;
use App\Models\TenantModule;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DemoTenantSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::updateOrCreate(
            ['slug' => 'umeed'],
            [
                'name' => 'Umeed Foundation',
                'category' => 'ngo',
                'status' => 'active',
                'template' => 'ngo',
                'published' => true,
            ]
        );

        TenantDomain::updateOrCreate(
            ['domain' => 'umeed.'.config('platform.base_domain')],
            [
                'tenant_id' => $tenant->id,
                'type' => 'subdomain',
                'is_primary' => true,
                'verified' => true,
                'active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'admin@umeed.test'],
            [
                'tenant_id' => $tenant->id,
                'name' => 'Umeed Admin',
                'password' => Hash::make('password'),
                'role' => 'admin',
            ]
        );

        // Modules
        foreach (['blog', 'campaigns', 'volunteers', 'donations', 'events', 'team', 'gallery', 'forms'] as $m) {
            TenantModule::updateOrCreate(
                ['tenant_id' => $tenant->id, 'module' => $m],
                ['enabled' => true]
            );
        }

        // Settings — theme & contact
        $tenant->setSetting('theme', 'primary_color', '#0f6b5c');
        $tenant->setSetting('theme', 'secondary_color', '#ffb400');
        $tenant->setSetting('theme', 'font_heading', 'Baloo 2');
        $tenant->setSetting('theme', 'font_body', 'Mukta');
        $tenant->setSetting('general', 'tagline', 'Education, health and livelihood for communities.');
        $tenant->setSetting('contact', 'email', 'hello@umeed.org');
        $tenant->setSetting('contact', 'phone', '+91 98765 43210');
        $tenant->setSetting('contact', 'address', '12 Community Lane, New Delhi');
        $tenant->setSetting('social', 'facebook', '');
        $tenant->setSetting('social', 'instagram', '');
        $tenant->setSetting('social', 'twitter', '');
        $tenant->setSetting('social', 'youtube', '');
        $tenant->setSetting('ngo', 'upi_id', 'umeed@upi');
        $tenant->setSetting('seo', 'default_description', 'Umeed Foundation works for education, health and livelihood.');
        $tenant->setSetting('seo', 'google_analytics_id', '');
        $tenant->setSetting('seo', 'ms_clarity_id', '');

        // Apply NGO template (creates pages + sections)
        $this->call(TemplateSeeder::class);
        app(\App\Http\Controllers\Api\TenantController::class)->applyTemplate($tenant, 'ngo');

        // Header menu
        $menu = Menu::firstOrCreate(
            ['tenant_id' => $tenant->id, 'location' => 'header'],
            ['name' => 'Main Menu']
        );
        $menu->items()->delete();
        $nav = [
            ['Home', '/'], ['About Us', '/about'], ['Programs', '/programs'],
            ['Campaigns', '/campaigns'], ['Blog', '/blog'], ['Contact', '/contact'],
        ];
        foreach ($nav as $i => [$title, $url]) {
            MenuItem::create(['menu_id' => $menu->id, 'title' => $title, 'url' => $url, 'sort' => $i]);
        }

        // Sample data
        Campaign::create([
            'tenant_id' => $tenant->id, 'title' => 'Winter Shelter Drive',
            'slug' => 'winter-shelter', 'description' => 'Provide blankets and warm meals to families during winter.',
            'goal_amount' => 50000, 'raised_amount' => 18500, 'status' => 'active',
        ]);
        Campaign::create([
            'tenant_id' => $tenant->id, 'title' => 'School Kits for 500 Children',
            'slug' => 'school-kits', 'description' => 'Bags, books and uniforms for children starting school.',
            'goal_amount' => 75000, 'raised_amount' => 22000, 'status' => 'active',
        ]);

        Blog::create([
            'tenant_id' => $tenant->id, 'title' => 'A day at the community library',
            'slug' => 'community-library-day', 'status' => 'published',
            'body' => '<p>Our volunteers spent the weekend setting up the community library...</p>',
            'published_at' => now(),
        ]);

        TeamMember::create(['tenant_id' => $tenant->id, 'name' => 'Priya Sharma', 'role' => 'Founder & Director', 'bio' => 'Social worker with 15 years of experience.', 'sort' => 1]);
        TeamMember::create(['tenant_id' => $tenant->id, 'name' => 'Amit Verma', 'role' => 'Programs Head', 'bio' => 'Leads education and health initiatives.', 'sort' => 2]);

        DB::table('activity_logs')->insert([
            'tenant_id' => $tenant->id, 'user_id' => null, 'action' => 'seed.demo_tenant',
            'payload' => json_encode(['note' => 'Demo tenant seeded']), 'created_at' => now(), 'updated_at' => now(),
        ]);
    }
}
