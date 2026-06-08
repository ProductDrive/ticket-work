<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Ticket;
use App\Services\TicketPdfService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\HttpFoundation\Response;

class TicketController extends Controller
{
    public function __construct(private TicketPdfService $pdfService) {}

    public function index(Request $request, Event $event): JsonResponse
    {
        if ($event->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $tickets = $event->tickets()->latest()->get();

        return response()->json($tickets);
    }

    public function store(Request $request, Event $event): JsonResponse
    {
        if ($event->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'attendee_name' => 'required|string|max:255',
            'attendee_email' => 'required|email|max:255',
            'attendee_phone' => 'nullable|string|max:20',
            'max_scans' => 'sometimes|integer|min:1',
        ]);

        $user = $request->user();

        if ($user->hasReachedTicketLimit()) {
            return response()->json([
                'message' => 'Ticket limit reached. Please upgrade your plan.',
            ], 403);
        }

        $validated['user_id'] = $user->id;
        $validated['event_id'] = $event->id;
        $validated['valid_from'] = $event->start_date->format('Y-m-d') . ' ' . $event->start_time->format('H:i:s');
        $validated['valid_until'] = $event->end_date->format('Y-m-d') . ' ' . $event->end_time->format('H:i:s');

        $ticket = Ticket::create($validated);

        return response()->json($ticket, 201);
    }

    public function bulkStore(Request $request, Event $event): JsonResponse
    {
        if ($event->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'tickets' => 'required|array|min:1',
            'tickets.*.attendee_name' => 'required|string|max:255',
            'tickets.*.attendee_email' => 'required|email|max:255',
            'tickets.*.attendee_phone' => 'nullable|string|max:20',
        ]);

        $user = $request->user();
        $created = [];
        $errors = [];

        foreach ($validated['tickets'] as $i => $data) {
            if ($user->hasReachedTicketLimit()) {
                $errors[] = "Row {$i}: Ticket limit reached. Created " . count($created) . " tickets.";
                break;
            }

            try {
                $data['user_id'] = $user->id;
                $data['event_id'] = $event->id;
                $data['valid_from'] = $event->start_date->format('Y-m-d') . ' ' . $event->start_time->format('H:i:s');
                $data['valid_until'] = $event->end_date->format('Y-m-d') . ' ' . $event->end_time->format('H:i:s');
                $created[] = Ticket::create($data);
            } catch (\Exception $e) {
                $errors[] = "Row {$i}: {$e->getMessage()}";
            }
        }

        return response()->json([
            'created' => $created,
            'errors' => $errors,
            'total_created' => count($created),
        ], count($errors) > 0 ? 207 : 201);
    }

    public function show(Request $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return response()->json($ticket->load('event'));
    }

    public function downloadPdf(Request $request, Ticket $ticket): Response
    {
        if ($ticket->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $ticket->load('event');

        return $this->pdfService->download($ticket);
    }

    public function destroy(Request $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $ticket->delete();

        return response()->json(['message' => 'Ticket deleted']);
    }

    public function shareEmail(Request $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $ticket->load('event');

        try {
            $pdfOutput = $this->pdfService->output($ticket);

            Mail::send('emails.ticket', ['ticket' => $ticket], function ($message) use ($ticket, $pdfOutput) {
                $message->to($ticket->attendee_email, $ticket->attendee_name)
                    ->subject("Your Ticket: {$ticket->event->title}")
                    ->attachData($pdfOutput, "ticket-{$ticket->code}.pdf", [
                        'mime' => 'application/pdf',
                    ]);
            });

            return response()->json(['message' => 'Ticket sent via email']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to send email: ' . $e->getMessage()], 500);
        }
    }

    public function shareWhatsApp(Request $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $ticket->load('event');
        $event = $ticket->event;

        $message = "🎫 *Ticket for {$event->title}*\n\n"
            . "Name: {$ticket->attendee_name}\n"
            . "Code: {$ticket->code}\n"
            . "Date: {$event->start_date}\n"
            . "Time: {$event->start_time} - {$event->end_time}\n"
            . "Venue: {$event->venue_address}\n\n"
            . "Present this code at the entrance.";

        $phone = preg_replace('/[^0-9]/', '', $ticket->attendee_phone ?? '');
        $url = "https://wa.me/{$phone}?text=" . urlencode($message);

        return response()->json([
            'whatsapp_url' => $url,
            'message' => $message,
        ]);
    }
}
