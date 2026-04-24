<?php

namespace App\Jobs;

use App\Mail\ApplicationResultMail;
use App\Models\Application;
use App\Models\NotificationLog;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendResultMailJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $applicationId,
        public string $mailSubject,
        public string $mailBody
    ) {}

    public function handle(): void
    {
        $application = Application::query()->with(['candidate', 'campaign'])->find($this->applicationId);
        if (! $application) {
            return;
        }

        $candidate = $application->candidate;
        if (! $candidate?->email) {
            return;
        }

        Mail::to($candidate->email)->send(new ApplicationResultMail($application, $this->mailSubject, $this->mailBody));

        NotificationLog::create([
            'user_id' => $application->candidate_id,
            'application_id' => $application->id,
            'type' => 'final_result',
            'subject' => $this->mailSubject,
            'message' => $this->mailBody,
            'sent_at' => now(),
        ]);
    }
}
