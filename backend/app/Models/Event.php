<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'description',
        'venue_address',
        'start_date',
        'end_date',
        'start_time',
        'end_time',
        'status',
        'cover_image',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'start_time' => 'datetime:H:i',
            'end_time' => 'datetime:H:i',
        ];
    }

    public function organizer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }

    public function scanLogs()
    {
        return $this->hasManyThrough(ScanLog::class, Ticket::class);
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }
}
