<?php

namespace Database\Seeders;

use App\Models\Blog;
use App\Models\Campaign;
use App\Models\DonationRequest;
use App\Models\Event;
use App\Models\Media;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\TeamMember;
use App\Models\Tenant;
use App\Models\Volunteer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class UmeedDummyDataSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::where('slug', 'umeed')->firstOrFail();
        $tid = $tenant->id;

        // ---------- Campaigns ----------
        $campaigns = [
            ['Clean Water for Village Schools', 'clean-water-schools', 'Install RO water purifiers and rainwater harvesting in 10 government schools.', 120000, 67400],
            ['Winter Clothing Drive', 'winter-clothing', 'Collect and distribute 2000 warm clothing kits for homeless and low-income families.', 60000, 41200],
            ['Digital Literacy for Women', 'digital-literacy-women', 'Train 300 women in smartphone use, UPI payments and online safety.', 45000, 12800],
            ['Mid-day Meal Expansion', 'midday-meal', 'Sponsor cooked mid-day meals for 500 children in two municipal schools.', 90000, 88500],
            ['Scholarship Fund 2026', 'scholarship-fund', 'Annual scholarships for meritorious students from underserved communities.', 150000, 32000],
        ];
        foreach ($campaigns as [$title, $slug, $desc, $goal, $raised]) {
            Campaign::firstOrCreate(
                ['tenant_id' => $tid, 'slug' => $slug],
                ['title' => $title, 'description' => $desc, 'goal_amount' => $goal, 'raised_amount' => $raised, 'status' => 'active']
            );
        }

        // ---------- Blogs ----------
        $blogs = [
            ['A day at the community library', 'community-library-day',
             '<p>Our volunteers spent the weekend setting up the community library in Shahdara. Over 120 children visited on the first day itself.</p><p>"Mujhe bohot accha laga, ab main har hafte yahan aaugi," said 9-year-old Ananya.</p><h3>What is next</h3><p>We plan to add a reading corner and a small computer lab by next month.</p>'],
            ['How your UPI donation reaches us', 'upi-donation-guide',
             '<p>All donations made via UPI go <strong>directly</strong> to our verified account. No middlemen, no platform fees.</p><ol><li>Open any UPI app (GPay, PhonePe, Paytm)</li><li>Scan our QR or enter our UPI ID</li><li>Enter the amount and pay</li></ol><p>You will receive a receipt on WhatsApp within 24 hours.</p>'],
            ['Meet the women of the tailoring unit', 'tailoring-unit-women',
             '<p>What started as a 6-week tailoring course has become a full-fledged production unit. Today, 24 women earn a steady income stitching school uniforms and tote bags.</p><blockquote>"Pehle main ghar pe baithi rehti thi. Ab meri income meri pasand ki hai." — Sunita Devi, batch of 2023</blockquote>'],
            ['Health camp report: 480 check-ups in one day', 'health-camp-report',
             '<p>Our monthly health camp at Gandhi Nagar screened 480 people in a single day. 63 were referred for follow-up treatment, and 112 received free medicines.</p><p>Special thanks to the 15 volunteer doctors who gave their Saturday.</p>'],
            ['Volunteer spotlight: Ravi Kumar', 'volunteer-spotlight-ravi',
             '<p>Ravi Kumar, a software engineer, has been volunteering with us every Sunday for two years. He built our donation tracking sheet and teaches digital skills to our staff.</p><p>"It is the most rewarding code I have ever written," he laughs.</p>'],
        ];
        foreach ($blogs as [$title, $slug, $body]) {
            Blog::firstOrCreate(
                ['tenant_id' => $tid, 'slug' => $slug],
                ['title' => $title, 'body' => $body, 'status' => 'published', 'published_at' => now()->subDays(rand(1, 40))]
            );
        }

        // ---------- Events ----------
        $events = [
            ['Annual Day Celebration 2026', 'Annual function with cultural performances by children and award distribution for volunteers.', 'Umeed Community Hall, Shahdara', now()->addDays(18)->setTime(17, 0)],
            ['Blood Donation Camp', 'Free health checkup along with blood donation. Certificates and snacks provided.', 'District Hospital Blood Bank', now()->addDays(7)->setTime(9, 0)],
            ['Tree Plantation Drive', 'Plant 500 saplings along the Yamuna floodplain with school students.', 'Yamuna Floodplain, Near Old Bridge', now()->addDays(12)->setTime(7, 30)],
            ['Skill Workshop: Resume Writing', 'Free resume and interview workshop for youth seeking jobs.', 'Umeed Office, Room 2', now()->subDays(5)->setTime(11, 0), 'completed'],
        ];
        foreach ($events as $e) {
            [$title, $desc, $loc, $date] = $e;
            $status = $e[4] ?? 'upcoming';
            Event::firstOrCreate(
                ['tenant_id' => $tid, 'title' => $title],
                ['description' => $desc, 'location' => $loc, 'starts_at' => $date, 'status' => $status]
            );
        }

        // ---------- Team ----------
        $team = [
            ['Priya Sharma', 'Founder & Director', 'Social worker with 15 years of experience in community development.'],
            ['Amit Verma', 'Programs Head', 'Leads education and health initiatives across all sites.'],
            ['Sunita Devi', 'Livelihood Coordinator', 'Tailoring unit lead; trained over 200 women.'],
            ['Rahul Gupta', 'Digital & Data', 'Manages our website, donation tracking and MIS.'],
            ['Kavita Singh', 'Volunteer Manager', 'Onboards and coordinates 200+ volunteers.'],
            ['Dr. Neha Kapoor', 'Health Advisor', 'MBBS, runs monthly health camps pro-bono.'],
        ];
        foreach ($team as $i => [$name, $role, $bio]) {
            TeamMember::firstOrCreate(
                ['tenant_id' => $tid, 'name' => $name],
                ['role' => $role, 'bio' => $bio, 'sort' => $i + 1]
            );
        }

        // ---------- Volunteers ----------
        $volunteers = [
            ['Ravi Kumar', 'ravi.k@example.com', '9876500001', 'Teaching & Digital skills'],
            ['Meena Joshi', 'meena.j@example.com', '9876500002', 'Events & outreach'],
            ['Arjun Nair', 'arjun.n@example.com', '9876500003', 'Health camps'],
            ['Fatima Sheikh', 'fatima.s@example.com', '9876500004', 'Tailoring unit'],
            ['Vikram Singh', 'vikram.s@example.com', '9876500005', 'Admin & MIS'],
            ['Anjali Gupta', 'anjali.g@example.com', '9876500006', 'Fundraising'],
            ['Suresh Yadav', 'suresh.y@example.com', '9876500007', 'Driving & logistics'],
            ['Pooja Rani', 'pooja.r@example.com', '9876500008', 'Photography & social media'],
        ];
        foreach ($volunteers as [$name, $email, $phone, $interest]) {
            Volunteer::firstOrCreate(
                ['tenant_id' => $tid, 'email' => $email],
                ['name' => $name, 'phone' => $phone, 'interest' => $interest, 'status' => 'active']
            );
        }

        // ---------- Donation enquiries ----------
        $donations = [
            ['Rajesh Malhotra', 'rajesh.m@example.com', '5000', 'general', 'Monthly donor since 2023'],
            ['Anita Desai', 'anita.d@example.com', '2000', 'food', 'For mid-day meal sponsorship'],
            ['Global Textiles Pvt Ltd', 'hr@globaltextiles.example', '25000', 'general', 'CSR contribution Q4'],
            ['Mohammed Irfan', 'irfan.m@example.com', '1500', 'clothes', 'Winter drive support'],
            ['Sita Ram College', 'office@sitaram.example', '10000', 'books', 'Old books collection for library'],
            ['Deepak Chauhan', 'deepak.c@example.com', '750', 'general', ''],
            ['HDFC Employees Welfare', 'ewf@hdfc.example', '50000', 'general', 'Annual employee drive'],
            ['Kusum Lata', 'kusum.l@example.com', '300', 'toys', 'Birthday gift donation'],
        ];
        foreach ($donations as [$name, $email, $amt, $type, $msg]) {
            DonationRequest::firstOrCreate(
                ['tenant_id' => $tid, 'email' => $email, 'amount' => $amt],
                ['donor_name' => $name, 'type' => $type, 'message' => $msg, 'status' => 'acknowledged']
            );
        }

        // ---------- Gallery images (SVG placeholders stored as media) ----------
        $this->seedGallery($tenant);

        // ---------- Extra sections on home page ----------
        $home = Page::where('tenant_id', $tid)->where('slug', 'home')->first();
        if ($home && ! $home->sections()->where('type', 'gallery')->exists()) {
            $home->sections()->create([
                'tenant_id' => $tid, 'type' => 'gallery', 'variant' => 'default',
                'settings' => ['title' => 'Moments from our work', 'images' => $this->galleryPaths($tenant)],
                'sort' => 90,
            ]);
        }
        if ($home && ! $home->sections()->where('type', 'faq')->exists()) {
            $home->sections()->create([
                'tenant_id' => $tid, 'type' => 'faq', 'variant' => 'default',
                'settings' => [
                    'title' => 'Frequently asked questions',
                    'items' => [
                        ['q' => 'How can I donate?', 'a' => 'Use UPI to our verified ID, or submit the donation enquiry form. All funds go directly to our account.'],
                        ['q' => 'Is my donation tax-exempt?', 'a' => 'Yes, we are registered under 80G. You will receive a receipt for tax purposes.'],
                        ['q' => 'Can I volunteer part-time?', 'a' => 'Absolutely. Even 2 hours a week helps — teaching, events, drives or admin.'],
                        ['q' => 'Where do you work?', 'a' => 'Currently in Shahdara, Gandhi Nagar and Yamuna Vihar areas of Delhi.'],
                    ],
                ],
                'sort' => 91,
            ]);
        }

        // Flush site caches
        \Illuminate\Support\Facades\Cache::forget("site:{$tid}");
        \Illuminate\Support\Facades\Cache::forget("site:{$tid}:preview");
    }

    private function galleryPaths(Tenant $tenant): array
    {
        return [
            'tenants/'.$tenant->id.'/gallery/library.svg',
            'tenants/'.$tenant->id.'/gallery/healthcamp.svg',
            'tenants/'.$tenant->id.'/gallery/tailoring.svg',
            'tenants/'.$tenant->id.'/gallery/volunteers.svg',
            'tenants/'.$tenant->id.'/gallery/trees.svg',
            'tenants/'.$tenant->id.'/gallery/meal.svg',
            'tenants/'.$tenant->id.'/gallery/classroom.svg',
            'tenants/'.$tenant->id.'/gallery/camp.svg',
        ];
    }

    private function seedGallery(Tenant $tenant): void
    {
        $dir = 'tenants/'.$tenant->id.'/gallery';
        $themes = [
            'library' => ['#0f6b5c', 'Community Library'],
            'healthcamp' => ['#c8385a', 'Health Camp'],
            'tailoring' => ['#7c3aed', 'Tailoring Unit'],
            'volunteers' => ['#b45309', 'Volunteers'],
            'trees' => ['#15803d', 'Tree Drive'],
            'meal' => ['#ea580c', 'Mid-day Meals'],
            'classroom' => ['#1d4ed8', 'Classroom'],
            'camp' => ['#0e7490', 'Camp'],
        ];
        foreach ($themes as $name => [$color, $label]) {
            $path = "$dir/$name.svg";
            if (! Storage::disk('public')->exists($path)) {
                $svg = $this->svg($color, $label);
                Storage::disk('public')->put($path, $svg);
            }
            Media::firstOrCreate(
                ['tenant_id' => $tenant->id, 'path' => $path],
                ['name' => "$label.svg", 'folder' => 'gallery', 'disk' => 'public', 'mime' => 'image/svg+xml', 'size' => 500]
            );
        }
    }

    private function svg(string $color, string $label): string
    {
        return '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">'
            .'<rect width="800" height="500" fill="'.$color.'"/>'
            .'<circle cx="400" cy="200" r="80" fill="rgba(255,255,255,0.15)"/>'
            .'<text x="400" y="215" font-family="sans-serif" font-size="28" fill="#fff" text-anchor="middle">'.$label.'</text>'
            .'<text x="400" y="420" font-family="sans-serif" font-size="18" fill="rgba(255,255,255,0.7)" text-anchor="middle">Umeed Foundation</text>'
            .'</svg>';
    }
}
