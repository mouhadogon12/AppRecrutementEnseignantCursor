<?php

namespace App\Jobs;

use App\Mail\InterviewConvocationMail;
use App\Models\InterviewSchedule;
use App\Models\NotificationLog;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendInterviewConvocationJob implements ShouldQueue
{
    use Queueable;

    public function __construct(public int $scheduleId) {}

    public function handle(): void
    {
        $schedule = InterviewSchedule::with(['application.candidate', 'application.campaign', 'juryMembers'])->find($this->scheduleId);
        if (! $schedule) {
            return;
        }

        $candidate = $schedule->application?->candidate;
        if ($candidate?->email) {
            Mail::to($candidate->email)->send(new InterviewConvocationMail($schedule, $candidate, 'candidat'));
            NotificationLog::create([
                'user_id' => $candidate->id,
                'application_id' => $schedule->application_id,
                'type' => 'interview_convocation_candidate',
                'subject' => 'Convocation entretien',
                'message' => 'Convocation envoyee au candidat.',
                'sent_at' => now(),
            ]);
        }

        foreach ($schedule->juryMembers as $member) {
            if (! $member->email) {
                continue;
            }
            Mail::to($member->email)->send(new InterviewConvocationMail($schedule, $member, 'jury'));
            NotificationLog::create([
                'user_id' => $member->id,
                'application_id' => $schedule->application_id,
                'type' => 'interview_convocation_jury',
                'subject' => 'Affectation jury',
                'message' => 'Convocation jury envoyee.',
                'sent_at' => now(),
            ]);
        }
    }
}
