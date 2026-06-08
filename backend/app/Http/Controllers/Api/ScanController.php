<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\ScanLog;
use App\Models\Ticket;
use App\Services\ExpoPushService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScanController extends Controller
{
    public function __construct(private ExpoPushService $pushService) {}

    public function scan(Request $request): JsonResponse
    {
        $request->validate([
            'code' => 'required|string|max:8',
        ]);

        $ticket = Ticket::where('code', strtoupper($request->code))
            ->with('event')
            ->first();

        if (!$ticket) {
            ScanLog::create([
                'ticket_id' => null,
                'scanned_by' => $request->user()->id,
                'result' => 'invalid',
                'message' => 'Ticket not found',
            ]);

            return response()->json([
                'valid' => false,
                'message' => 'Ticket not found',
            ], 404);
        }

        if ($ticket->status !== 'active') {
            $this->logScan($ticket, $request->user()->id, 'invalid', 'Ticket is ' . $ticket->status);

            return response()->json([
                'valid' => false,
                'message' => "Ticket is {$ticket->status}",
            ]);
        }

        if ($ticket->valid_from && now()->lt($ticket->valid_from)) {
            $this->logScan($ticket, $request->user()->id, 'invalid', 'Event has not started yet');

            return response()->json([
                'valid' => false,
                'message' => 'Event has not started yet',
            ]);
        }

        if ($ticket->valid_until && now()->gt($ticket->valid_until)) {
            $this->logScan($ticket, $request->user()->id, 'expired', 'Event has ended');

            return response()->json([
                'valid' => false,
                'message' => 'Event has ended',
            ]);
        }

        if ($ticket->scan_count >= $ticket->max_scans) {
            $this->logScan($ticket, $request->user()->id, 'already_used', 'Maximum scans reached');

            return response()->json([
                'valid' => false,
                'message' => 'Ticket has already been used',
                'scan_count' => $ticket->scan_count,
                'max_scans' => $ticket->max_scans,
            ]);
        }

        $scanLog = $ticket->markScanned($request->user()->id);

        $this->pushService->sendToUser(
            $ticket->user_id,
            'Ticket Scanned',
            "{$ticket->attendee_name}'s ticket for {$ticket->event->title} was scanned ({$ticket->scan_count}/{$ticket->max_scans})",
            [
                'type' => 'ticket_scanned',
                'ticket_code' => $ticket->code,
                'event_title' => $ticket->event->title,
                'scan_count' => $ticket->scan_count,
            ]
        );

        $this->pushService->sendToUser(
            $request->user()->id,
            'Scan Successful',
            "Ticket {$ticket->code} validated for {$ticket->attendee_name}",
            [
                'type' => 'scan_performed',
                'ticket_code' => $ticket->code,
            ]
        );

        return response()->json([
            'valid' => true,
            'message' => 'Ticket is valid',
            'ticket' => [
                'code' => $ticket->code,
                'attendee_name' => $ticket->attendee_name,
                'attendee_email' => $ticket->attendee_email,
                'event_title' => $ticket->event->title,
                'scan_count' => $ticket->scan_count,
                'max_scans' => $ticket->max_scans,
            ],
            'scan' => $scanLog,
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $logs = ScanLog::with(['ticket.event', 'scanner'])
            ->where('scanned_by', $request->user()->id)
            ->latest()
            ->paginate(50);

        return response()->json($logs);
    }

    public function eventLogs(Request $request, Event $event): JsonResponse
    {
        if ($event->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $logs = ScanLog::whereHas('ticket', function ($q) use ($event) {
            $q->where('event_id', $event->id);
        })->with(['ticket', 'scanner'])->latest()->paginate(50);

        return response()->json($logs);
    }

    private function logScan(?Ticket $ticket, int $scannedBy, string $result, string $message): void
    {
        ScanLog::create([
            'ticket_id' => $ticket?->id,
            'scanned_by' => $scannedBy,
            'result' => $result,
            'message' => $message,
        ]);
    }
}
