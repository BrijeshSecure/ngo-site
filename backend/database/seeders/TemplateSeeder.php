<?php

namespace Database\Seeders;

use App\Models\Template;
use Illuminate\Database\Seeder;

class TemplateSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->templates() as $t) {
            Template::updateOrCreate(
                ['slug' => $t['slug']],
                [
                    'name' => $t['name'],
                    'category' => $t['category'],
                    'blueprint' => $t['blueprint'],
                    'is_active' => true,
                ]
            );
        }
    }

    private function s(string $type, array $settings = [], string $variant = 'default'): array
    {
        return ['type' => $type, 'variant' => $variant, 'settings' => $settings];
    }

    private function p(string $title, string $slug, array $sections, array $seo = []): array
    {
        return [
            'title' => $title,
            'slug' => $slug,
            'seo' => $seo ?: ['title' => $title],
            'sections' => $sections,
        ];
    }

    private function templates(): array
    {
        return [
            $this->ngoTemplate(),
            $this->businessTemplate(),
            $this->educationTemplate(),
            $this->generalTemplate(),
        ];
    }

    private function ngoTemplate(): array
    {
        return [
            'name' => 'NGO & Charity',
            'slug' => 'ngo',
            'category' => 'ngo',
            'blueprint' => [
                'theme' => [
                    'primary_color' => '#0f6b5c',
                    'secondary_color' => '#ffb400',
                    'font_heading' => 'Baloo 2',
                    'font_body' => 'Mukta',
                ],
                'pages' => [
                    $this->p('Home', 'home', [
                        $this->s('hero', [
                            'title' => 'Every child deserves a reason to hope.',
                            'subtitle' => 'We work with families on education, health and livelihood, one neighbourhood at a time.',
                            'button_label' => 'Volunteer with us',
                            'button_url' => '/volunteer',
                            'secondary_label' => 'Donate now',
                            'secondary_url' => '/donate',
                            'image' => '',
                            'align' => 'left',
                        ]),
                        $this->s('stats_counter', [
                            'title' => 'Our impact so far',
                            'items' => [
                                ['value' => '1200+', 'label' => 'Children supported'],
                                ['value' => '3500', 'label' => 'Meals distributed'],
                                ['value' => '48', 'label' => 'Health camps held'],
                                ['value' => '200+', 'label' => 'Volunteers'],
                            ],
                        ]),
                        $this->s('about', [
                            'title' => 'Who we are',
                            'text' => 'We are a community-driven organization working for education, health, women\'s livelihood and a cleaner environment.',
                            'image' => '',
                        ]),
                        $this->s('services_grid', [
                            'title' => 'Our causes',
                            'subtitle' => 'Four focus areas, one mission',
                            'items' => [
                                ['title' => 'Education', 'text' => 'After-school classes, books and school kits for children at risk of dropping out.', 'icon' => '🎓'],
                                ['title' => 'Health', 'text' => 'Free check-up camps and health awareness in underserved areas.', 'icon' => '🏥'],
                                ['title' => 'Women\'s livelihood', 'text' => 'Skill training and self-help groups so women can earn independently.', 'icon' => '👩‍💼'],
                                ['title' => 'Environment', 'text' => 'Tree planting, waste segregation and water saving drives.', 'icon' => '🌱'],
                            ],
                        ]),
                        $this->s('campaign_listing', ['title' => 'Active campaigns']),
                        $this->s('testimonials', [
                            'title' => 'What people say',
                            'items' => [
                                ['quote' => 'This organization changed my daughter\'s future.', 'name' => 'Parent, Delhi'],
                                ['quote' => 'Volunteering here gave me purpose.', 'name' => 'Student volunteer'],
                            ],
                        ]),
                        $this->s('cta', [
                            'title' => 'Ready to make a difference?',
                            'text' => 'Join us as a volunteer or support our campaigns.',
                            'button_label' => 'Get involved',
                            'button_url' => '/volunteer',
                        ]),
                    ]),
                    $this->p('About Us', 'about', [
                        $this->s('hero', ['title' => 'About us', 'subtitle' => 'Our story, mission and vision.']),
                        $this->s('rich_text', [
                            'title' => 'Our story',
                            'content' => '<p>We started with a simple belief: every person deserves dignity, education and a fair chance. Today we run programs across education, health, women\'s livelihood and environment.</p>',
                        ]),
                        $this->s('stats_counter', ['items' => [
                            ['value' => '10+', 'label' => 'Years of work'],
                            ['value' => '25', 'label' => 'Neighbourhoods reached'],
                        ]]),
                        $this->s('team', ['title' => 'Our team']),
                    ]),
                    $this->p('Our Programs', 'programs', [
                        $this->s('hero', ['title' => 'Our programs', 'subtitle' => 'What we do, every day.']),
                        $this->s('services_grid', [
                            'title' => 'Focus areas',
                            'items' => [
                                ['title' => 'Education', 'text' => 'Evening classes, books and digital basics.', 'icon' => '📚'],
                                ['title' => 'Health', 'text' => 'Health camps and awareness drives.', 'icon' => '🩺'],
                                ['title' => 'Livelihood', 'text' => 'Tailoring, crafts and banking literacy.', 'icon' => '🧵'],
                                ['title' => 'Environment', 'text' => 'Green drives and waste management.', 'icon' => '♻️'],
                            ],
                        ]),
                    ]),
                    $this->p('Campaigns', 'campaigns', [
                        $this->s('hero', ['title' => 'Campaigns', 'subtitle' => 'Support a cause that matters.']),
                        $this->s('campaign_listing', ['title' => 'Ongoing campaigns']),
                        $this->s('cta', ['title' => 'Want to run a campaign with us?', 'button_label' => 'Contact us', 'button_url' => '/contact']),
                    ]),
                    $this->p('Volunteer', 'volunteer', [
                        $this->s('hero', ['title' => 'Volunteer with us', 'subtitle' => 'Give your time, skills or voice.']),
                        $this->s('text_image', [
                            'title' => 'How volunteering works',
                            'text' => '<p>Fill the form and our team will reach out. Volunteers can help in teaching, events, drives and administration.</p>',
                            'image' => '',
                        ]),
                        $this->s('contact_form', ['title' => 'Volunteer sign-up', 'form_type' => 'volunteer']),
                    ]),
                    $this->p('Donate', 'donate', [
                        $this->s('hero', ['title' => 'Support our work', 'subtitle' => 'Your contribution goes directly to our verified account.']),
                        $this->s('text_image', [
                            'title' => 'Ways to give',
                            'content' => '<ul><li>UPI transfer to our verified ID</li><li>Food, clothes and book donations</li><li>Sponsorship for campaigns</li></ul>',
                            'image' => '',
                        ]),
                        $this->s('contact_form', ['title' => 'Donation enquiry', 'form_type' => 'donation']),
                    ]),
                    $this->p('Blog', 'blog', [
                        $this->s('hero', ['title' => 'Stories & updates']),
                        $this->s('blog_listing', ['title' => 'Latest from the field']),
                    ]),
                    $this->p('Gallery', 'gallery', [
                        $this->s('hero', ['title' => 'Gallery']),
                        $this->s('gallery', ['title' => 'Moments from our work']),
                    ]),
                    $this->p('Our Team', 'team', [
                        $this->s('hero', ['title' => 'Meet the team']),
                        $this->s('team', ['title' => '']),
                    ]),
                    $this->p('Contact Us', 'contact', [
                        $this->s('hero', ['title' => 'Contact us', 'subtitle' => 'We would love to hear from you.']),
                        $this->s('contact_form', ['title' => 'Send us a message', 'form_type' => 'contact']),
                        $this->s('map_embed', ['title' => 'Find us', 'embed_url' => '']),
                    ]),
                ],
            ],
        ];
    }

    private function businessTemplate(): array
    {
        return [
            'name' => 'Business & Corporate',
            'slug' => 'business',
            'category' => 'business',
            'blueprint' => [
                'theme' => ['primary_color' => '#1d4ed8', 'secondary_color' => '#f59e0b'],
                'pages' => [
                    $this->p('Home', 'home', [
                        $this->s('hero', ['title' => 'Welcome to our company', 'subtitle' => 'Quality products and services you can trust.']),
                        $this->s('services_grid', ['title' => 'What we offer', 'items' => [
                            ['title' => 'Consulting', 'text' => 'Expert guidance for your business.', 'icon' => '💼'],
                            ['title' => 'Products', 'text' => 'Reliable products delivered on time.', 'icon' => '📦'],
                            ['title' => 'Support', 'text' => 'Round-the-clock customer support.', 'icon' => '🛟'],
                        ]]),
                        $this->s('stats_counter', ['items' => [
                            ['value' => '500+', 'label' => 'Clients'],
                            ['value' => '12', 'label' => 'Years'],
                        ]]),
                        $this->s('testimonials', ['title' => 'Client testimonials']),
                        $this->s('cta', ['title' => 'Ready to work with us?', 'button_label' => 'Get a quote', 'button_url' => '/contact']),
                    ]),
                    $this->p('About Us', 'about', [
                        $this->s('hero', ['title' => 'About us']),
                        $this->s('rich_text', ['content' => '<p>We have been serving customers with quality and integrity.</p>']),
                    ]),
                    $this->p('Services', 'services', [
                        $this->s('hero', ['title' => 'Our services']),
                        $this->s('services_grid', ['title' => 'Services', 'items' => [
                            ['title' => 'Service 1', 'text' => 'Description of service 1.', 'icon' => '⚙️'],
                            ['title' => 'Service 2', 'text' => 'Description of service 2.', 'icon' => '📊'],
                            ['title' => 'Service 3', 'text' => 'Description of service 3.', 'icon' => '🚀'],
                        ]]),
                    ]),
                    $this->p('Contact Us', 'contact', [
                        $this->s('hero', ['title' => 'Contact us']),
                        $this->s('contact_form', ['title' => 'Request a quote', 'form_type' => 'contact']),
                        $this->s('map_embed', ['embed_url' => '']),
                    ]),
                ],
            ],
        ];
    }

    private function educationTemplate(): array
    {
        return [
            'name' => 'Education',
            'slug' => 'education',
            'category' => 'education',
            'blueprint' => [
                'theme' => ['primary_color' => '#7c3aed', 'secondary_color' => '#fbbf24'],
                'pages' => [
                    $this->p('Home', 'home', [
                        $this->s('hero', ['title' => 'Welcome to our institution', 'subtitle' => 'Nurturing minds, building futures.']),
                        $this->s('services_grid', ['title' => 'Programs', 'items' => [
                            ['title' => 'Primary', 'text' => 'Classes 1–5', 'icon' => '🧒'],
                            ['title' => 'Secondary', 'text' => 'Classes 6–10', 'icon' => '🎒'],
                            ['title' => 'Senior', 'text' => 'Classes 11–12', 'icon' => '📘'],
                        ]]),
                        $this->s('stats_counter', ['items' => [
                            ['value' => '1200', 'label' => 'Students'],
                            ['value' => '60', 'label' => 'Teachers'],
                        ]]),
                        $this->s('cta', ['title' => 'Admissions open', 'button_label' => 'Apply now', 'button_url' => '/contact']),
                    ]),
                    $this->p('About', 'about', [
                        $this->s('hero', ['title' => 'About the institution']),
                        $this->s('rich_text', ['content' => '<p>Committed to holistic education.</p>']),
                        $this->s('gallery', ['title' => 'Campus life']),
                    ]),
                    $this->p('Contact', 'contact', [
                        $this->s('hero', ['title' => 'Contact us']),
                        $this->s('contact_form', ['title' => 'Enquiry', 'form_type' => 'contact']),
                    ]),
                ],
            ],
        ];
    }

    private function generalTemplate(): array
    {
        return [
            'name' => 'General Organization',
            'slug' => 'general',
            'category' => 'general',
            'blueprint' => [
                'theme' => ['primary_color' => '#334155', 'secondary_color' => '#0ea5e9'],
                'pages' => [
                    $this->p('Home', 'home', [
                        $this->s('hero', ['title' => 'Welcome', 'subtitle' => 'Who we are and what we do.']),
                        $this->s('about', ['title' => 'About us', 'text' => 'A short introduction to the organization.']),
                        $this->s('services_grid', ['title' => 'Our services', 'items' => [
                            ['title' => 'Service A', 'text' => 'What we do.', 'icon' => '⭐'],
                            ['title' => 'Service B', 'text' => 'What we do.', 'icon' => '⭐'],
                        ]]),
                        $this->s('faq', ['title' => 'Frequently asked questions', 'items' => [
                            ['q' => 'How can I reach you?', 'a' => 'Use the contact page.'],
                        ]]),
                        $this->s('cta', ['title' => 'Get in touch', 'button_label' => 'Contact', 'button_url' => '/contact']),
                    ]),
                    $this->p('About', 'about', [
                        $this->s('hero', ['title' => 'About us']),
                        $this->s('rich_text', ['content' => '<p>Tell your story here.</p>']),
                    ]),
                    $this->p('Services', 'services', [
                        $this->s('hero', ['title' => 'Services']),
                        $this->s('features_grid', ['title' => 'Why choose us', 'items' => [
                            ['title' => 'Fast', 'text' => 'Quick turnaround.', 'icon' => '⚡'],
                            ['title' => 'Reliable', 'text' => 'Trusted by clients.', 'icon' => '✅'],
                        ]]),
                    ]),
                    $this->p('Contact', 'contact', [
                        $this->s('hero', ['title' => 'Contact']),
                        $this->s('contact_form', ['title' => 'Message us', 'form_type' => 'contact']),
                    ]),
                ],
            ],
        ];
    }
}
