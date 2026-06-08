<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isOrganizer(): bool
    {
        return $this->role === 'organizer';
    }

    public function isManager(): bool
    {
        return $this->role === 'manager';
    }

    public function isAttendee(): bool
    {
        return $this->role === 'attendee';
    }

    public function events()
    {
        return $this->hasMany(Event::class);
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }

    public function activeSubscription()
    {
        return $this->hasOne(OwnerSubscription::class)
            ->where('status', 'active')
            ->where('expires_at', '>', now())
            ->latest();
    }

    public function ticketQuotaRemaining(): int
    {
        $plan = $this->activeSubscription?->subscriptionPlan;
        $limit = $plan ? $plan->ticket_limit : 10;
        $used = Ticket::where('user_id', $this->id)->count();
        return max(0, $limit - $used);
    }

    public function hasReachedTicketLimit(): bool
    {
        return $this->ticketQuotaRemaining() <= 0;
    }
}
