<?php

namespace Database\Seeders;

use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@ticketwork.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        User::factory()->create([
            'name' => 'Organizer',
            'email' => 'organizer@ticketwork.com',
            'password' => bcrypt('password'),
            'role' => 'organizer',
        ]);

        $plans = [
            [
                'name' => 'Free',
                'slug' => 'free',
                'description' => 'Get started with up to 10 tickets per event.',
                'ticket_limit' => 10,
                'price' => 0,
                'duration_days' => null,
                'features' => ['10 tickets', 'QR codes', 'Basic scanning'],
                'is_active' => true,
            ],
            [
                'name' => 'Starter',
                'slug' => 'starter',
                'description' => 'For growing events. Up to 100 tickets.',
                'ticket_limit' => 100,
                'price' => 9.99,
                'duration_days' => 30,
                'features' => ['100 tickets', 'QR codes', 'Email sharing', 'Scan analytics'],
                'is_active' => true,
            ],
            [
                'name' => 'Pro',
                'slug' => 'pro',
                'description' => 'For serious event organizers. Up to 1000 tickets.',
                'ticket_limit' => 1000,
                'price' => 29.99,
                'duration_days' => 30,
                'features' => ['1000 tickets', 'QR codes', 'Email & WhatsApp sharing', 'Scan analytics', 'Bulk import', 'Priority support'],
                'is_active' => true,
            ],
            [
                'name' => 'Enterprise',
                'slug' => 'enterprise',
                'description' => 'Unlimited tickets for large-scale events.',
                'ticket_limit' => 999999,
                'price' => 99.99,
                'duration_days' => 30,
                'features' => ['Unlimited tickets', 'QR codes', 'Email & WhatsApp sharing', 'Scan analytics', 'Bulk import', 'API access', 'Dedicated support'],
                'is_active' => true,
            ],
        ];

        foreach ($plans as $plan) {
            SubscriptionPlan::create($plan);
        }
    }
}
