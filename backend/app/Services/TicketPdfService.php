<?php

namespace App\Services;

use App\Models\Ticket;
use Barryvdh\DomPDF\PDF;

class TicketPdfService
{
    public function __construct(private PDF $pdf) {}

    public function generate(Ticket $ticket): \Barryvdh\DomPDF\PDF
    {
        $qrSvg = $ticket->qr_code;

        return $this->pdf->loadView('pdf.ticket', [
            'ticket' => $ticket,
            'qrSvg' => $qrSvg,
        ])->setPaper('a4', 'portrait');
    }

    public function download(Ticket $ticket)
    {
        $pdf = $this->generate($ticket);
        return $pdf->download("ticket-{$ticket->code}.pdf");
    }

    public function output(Ticket $ticket): string
    {
        $pdf = $this->generate($ticket);
        return $pdf->output();
    }
}
