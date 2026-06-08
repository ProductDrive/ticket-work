<!DOCTYPE html>
<html>
<head>
    <title>Your Ticket</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .body { padding: 20px; border: 1px solid #e5e7eb; }
        .code { font-size: 24px; font-weight: bold; text-align: center; letter-spacing: 4px; color: #4f46e5; }
        .details { margin: 20px 0; }
        .details dt { font-weight: bold; margin-top: 10px; }
        .details dd { margin-left: 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Your Ticket</h1>
        </div>
        <div class="body">
            <p>Hello <strong>{{ $ticket->attendee_name }}</strong>,</p>
            <p>Here is your ticket for <strong>{{ $ticket->event->title }}</strong>.</p>

            <div class="code">{{ $ticket->code }}</div>

            <dl class="details">
                <dt>Event</dt>
                <dd>{{ $ticket->event->title }}</dd>
                <dt>Date</dt>
                <dd>{{ $ticket->event->start_date }} - {{ $ticket->event->end_date }}</dd>
                <dt>Time</dt>
                <dd>{{ $ticket->event->start_time }} - {{ $ticket->event->end_time }}</dd>
                <dt>Venue</dt>
                <dd>{{ $ticket->event->venue_address }}</dd>
            </dl>

            <p>Please present this code at the entrance. You can also download the QR code attached to this email.</p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} TicketWork. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
