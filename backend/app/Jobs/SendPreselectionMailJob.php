<?php

namespace App\Jobs;

use App\Mail\ApplicationPreselectedMail;
use App\Models\Application;
use App\Models\NotificationLog;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendPreselectionMailJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $applicationId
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

        Mail::to($candidate->email)->send(new ApplicationPreselectedMail($application));

        NotificationLog::create([
            'user_id' => $application->candidate_id,
            'application_id' => $application->id,
            'type' => 'preselection',
            'subject' => 'Preselection au recrutement',
            'message' => 'Vous etes preselectionne pour la campagne '.$application->campaign?->title.'.',
            'sent_at' => now(),
        ]);
    }
}
