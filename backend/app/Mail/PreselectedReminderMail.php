<?php

namespace App\Mail;

use App\Models\Application;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PreselectedReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Application $application
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Relance : suite a votre preselection — '.$this->application->campaign?->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: view('mail.preselected-reminder', [
                'candidateName' => $this->application->candidate?->name ?? '',
                'campaignTitle' => $this->application->campaign?->title ?? '',
            ])->render(),
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
