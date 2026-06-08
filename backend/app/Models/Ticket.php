<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class Ticket extends Model
{
    protected $fillable = [
        'event_id',
        'user_id',
        'attendee_name',
        'attendee_email',
        'attendee_phone',
        'code',
        'qr_code',
        'scan_count',
        'max_scans',
        'valid_from',
        'valid_until',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'valid_from' => 'datetime',
            'valid_until' => 'datetime',
            'scan_count' => 'integer',
            'max_scans' => 'integer',
        ];
    }

    protected static function booted()
    {
        static::creating(function (Ticket $ticket) {
            if (!$ticket->code) {
                $ticket->code = self::generateUniqueCode();
            }
            if (!$ticket->qr_code) {
                $ticket->qr_code = self::generateQrCodeSvg($ticket->code);
            }
        });
    }

    public static function generateUniqueCode(): string
    {
        do {
            $code = strtoupper(Str::random(8));
        } while (static::where('code', $code)->exists());

        return $code;
    }

    public static function generateQrCodeSvg(string $code): string
    {
        return QrCode::format('svg')
            ->size(200)
            ->errorCorrection('M')
            ->generate($code);
    }

    public function event()
    {
        return $this->belongsTo(Event::class);
    }

    public function owner()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function scanLogs()
    {
        return $this->hasMany(ScanLog::class);
    }

    public function isValid(): bool
    {
        if ($this->status !== 'active') return false;
        if ($this->valid_from && now()->lt($this->valid_from)) return false;
        if ($this->valid_until && now()->gt($this->valid_until)) return false;
        if ($this->scan_count >= $this->max_scans) return false;
        return true;
    }

    public function markScanned(int $scannedByUserId): ScanLog
    {
        $this->increment('scan_count');

        return ScanLog::create([
            'ticket_id' => $this->id,
            'scanned_by' => $scannedByUserId,
            'scanned_at' => now(),
            'result' => 'valid',
            'message' => 'Ticket scanned successfully',
        ]);
    }
}
