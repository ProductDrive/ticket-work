<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 30px; color: #333; }
        .ticket { border: 3px solid #4f46e5; border-radius: 12px; padding: 0; max-width: 600px; margin: 0 auto; }
        .header { background: #4f46e5; color: #fff; padding: 20px 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .header p { margin: 5px 0 0; opacity: 0.9; font-size: 14px; }
        .body { padding: 30px; }
        .event-title { font-size: 20px; font-weight: bold; margin-bottom: 20px; text-align: center; }
        .qr-section { text-align: center; margin: 20px 0; }
        .qr-section svg { max-width: 180px; max-height: 180px; }
        .code { font-size: 28px; font-weight: bold; text-align: center; letter-spacing: 6px; color: #4f46e5; margin: 15px 0; }
        .details { width: 100%; margin: 20px 0; }
        .details td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; }
        .details td:first-child { font-weight: bold; color: #6b7280; width: 120px; }
        .footer { text-align: center; padding: 15px; color: #9ca3af; font-size: 11px; border-top: 1px solid #e5e7eb; }
        .badge { display: inline-block; background: #e0e7ff; color: #4f46e5; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
    </style>
</head>
<body>
    <div class="ticket">
        <div class="header">
            <h1>Entry Ticket</h1>
            <p>Present this ticket at the entrance</p>
        </div>
        <div class="body">
            <div class="event-title">{{ $ticket->event->title }}</div>

            <div class="qr-section">
                {!! $qrSvg !!}
            </div>

            <div class="code">{{ $ticket->code }}</div>

            <table class="details">
                <tr><td>Attendee</td><td>{{ $ticket->attendee_name }}</td></tr>
                <tr><td>Email</td><td>{{ $ticket->attendee_email }}</td></tr>
                <tr><td>Date</td><td>{{ $ticket->event->start_date }} - {{ $ticket->event->end_date }}</td></tr>
                <tr><td>Time</td><td>{{ $ticket->event->start_time }} - {{ $ticket->event->end_time }}</td></tr>
                <tr><td>Venue</td><td>{{ $ticket->event->venue_address }}</td></tr>
                <tr><td>Status</td><td><span class="badge">{{ ucfirst($ticket->status) }}</span></td></tr>
            </table>
        </div>
        <div class="footer">
            TicketWork &mdash; Powered by TicketWork
        </div>
    </div>
</body>
</html>
