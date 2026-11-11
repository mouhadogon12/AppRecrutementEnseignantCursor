<?php

namespace App\Mail;

use App\Models\InterviewSchedule;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InterviewConvocationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public InterviewSchedule $schedule,
        public User $recipient,
        public string $recipientRole,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Convocation entretien — '.$this->schedule->application?->campaign?->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'mail.interview-convocation',
            with: [
                'schedule' => $this->schedule,
                'recipient' => $this->recipient,
                'recipientRole' => $this->recipientRole,
                'campaignTitle' => $this->schedule->application?->campaign?->title ?? '',
                'candidateName' => $this->schedule->application?->candidate?->name ?? '',
            ],
        );
    }
}
