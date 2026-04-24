<?php

namespace App\Jobs;

use App\Mail\DraftReminderMail;
use App\Mail\PreselectedReminderMail;
use App\Models\Application;
use App\Models\NotificationLog;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendRecruitmentReminderJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $applicationId,
        public string $reminderType
    ) {
        if (! in_array($reminderType, ['reminder_draft', 'reminder_preselected'], true)) {
            throw new \InvalidArgumentException('Invalid reminder type.');
        }
    }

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

        if ($this->reminderType === 'reminder_draft') {
            $mailable = new DraftReminderMail($application);
            Mail::to($candidate->email)->send($mailable);
            NotificationLog::create([
                'user_id' => $application->candidate_id,
                'application_id' => $application->id,
                'type' => 'reminder_draft',
                'subject' => 'Relance : finalisez votre candidature',
                'message' => 'Relance automatique : dossier en brouillon pour '.$application->campaign?->title.'.',
                'sent_at' => now(),
            ]);
        } else {
            $mailable = new PreselectedReminderMail($application);
            Mail::to($candidate->email)->send($mailable);
            NotificationLog::create([
                'user_id' => $application->candidate_id,
                'application_id' => $application->id,
                'type' => 'reminder_preselected',
                'subject' => 'Relance : suite a votre preselection',
                'message' => 'Relance automatique : preselection pour '.$application->campaign?->title.'.',
                'sent_at' => now(),
            ]);
        }
    }
}
