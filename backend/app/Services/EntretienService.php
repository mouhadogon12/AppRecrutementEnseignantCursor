<?php

namespace App\Services;

use App\Jobs\SendInterviewConvocationJob;
use App\Models\Application;
use App\Models\InterviewSchedule;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class EntretienService
{
    public function __construct(
        private NotificationService $notifications,
    ) {}

    public function schedule(
        Application $application,
        string $scheduledAt,
        string $location,
        array $juryUserIds,
        User $createdBy,
    ): InterviewSchedule {
        abort_unless(
            in_array($application->status, ['preselected', 'interviewed'], true),
            422,
            'Seules les candidatures preselectionnees peuvent etre convoquees.'
        );

        return DB::transaction(function () use ($application, $scheduledAt, $location, $juryUserIds, $createdBy) {
            $schedule = InterviewSchedule::create([
                'application_id' => $application->id,
                'scheduled_at' => $scheduledAt,
                'location' => $location,
                'status' => 'planned',
                'created_by' => $createdBy->id,
            ]);

            $juryIds = User::query()
                ->whereIn('id', $juryUserIds)
                ->whereIn('role', ['enseignant', 'chef_departement'])
                ->pluck('id')
                ->all();

            $schedule->juryMembers()->sync($juryIds);

            $this->sendConvocations($schedule);

            return $schedule->load(['application.candidate', 'application.campaign', 'juryMembers', 'creator']);
        });
    }

    public function sendConvocations(InterviewSchedule $schedule): void
    {
        $schedule->loadMissing(['application.candidate', 'application.campaign', 'juryMembers']);

        SendInterviewConvocationJob::dispatch($schedule->id);

        $candidate = $schedule->application->candidate;
        if ($candidate) {
            $this->notifications->notify(
                $candidate,
                'interview_convocation',
                'Convocation a un entretien',
                'Vous etes convoque(e) le '.$schedule->scheduled_at->format('d/m/Y H:i')
                    .' — '.$schedule->location
                    .' pour la campagne '.$schedule->application->campaign?->title.'.',
                ['interview_schedule_id' => $schedule->id, 'application_id' => $schedule->application_id]
            );
        }

        foreach ($schedule->juryMembers as $member) {
            $this->notifications->notify(
                $member,
                'interview_jury_assignment',
                'Affectation jury d entretien',
                'Entretien du candidat '.$schedule->application->candidate?->name
                    .' le '.$schedule->scheduled_at->format('d/m/Y H:i')
                    .' — '.$schedule->location.'.',
                ['interview_schedule_id' => $schedule->id, 'application_id' => $schedule->application_id]
            );
        }

        $schedule->update(['convocation_sent_at' => now()]);
    }

    public function cancel(InterviewSchedule $schedule): InterviewSchedule
    {
        $schedule->update(['status' => 'cancelled']);

        return $schedule->fresh()->load(['application.candidate', 'juryMembers']);
    }

    public function complete(InterviewSchedule $schedule): InterviewSchedule
    {
        $schedule->update(['status' => 'completed']);

        return $schedule->fresh()->load(['application.candidate', 'juryMembers']);
    }
}
