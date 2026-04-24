<?php

namespace App\Console\Commands;

use App\Jobs\SendRecruitmentReminderJob;
use App\Models\Application;
use App\Models\NotificationLog;
use Carbon\Carbon;
use Illuminate\Console\Command;

class RecruitmentSendRemindersCommand extends Command
{
    protected $signature = 'recruitment:send-reminders';

    protected $description = 'Envoie les relances automatiques (brouillons proches de la cloture, preselections sans entretien)';

    public function handle(): int
    {
        $cooldown = (int) config('recruitment.reminder_cooldown_days', 7);
        $draftDays = (int) config('recruitment.draft_reminder_days_before_close', 7);
        $preselectedAfter = (int) config('recruitment.preselected_reminder_after_days', 5);

        $draftCount = $this->dispatchDraftReminders($cooldown, $draftDays);
        $preCount = $this->dispatchPreselectedReminders($cooldown, $preselectedAfter);

        $this->info("Relances brouillon programmees : {$draftCount}");
        $this->info("Relances preselection programmees : {$preCount}");

        return self::SUCCESS;
    }

    private function recentlyReminded(int $applicationId, string $type, int $cooldownDays): bool
    {
        return NotificationLog::query()
            ->where('application_id', $applicationId)
            ->where('type', $type)
            ->where('sent_at', '>=', now()->subDays($cooldownDays))
            ->exists();
    }

    private function dispatchDraftReminders(int $cooldown, int $draftDays): int
    {
        $end = Carbon::today()->addDays($draftDays);
        $n = 0;

        Application::query()
            ->where('status', 'draft')
            ->whereHas('campaign', function ($q) use ($end) {
                $q->where('status', 'open')
                    ->whereDate('close_date', '<=', $end)
                    ->whereDate('close_date', '>=', Carbon::today());
            })
            ->with(['campaign'])
            ->chunkById(50, function ($applications) use ($cooldown, &$n) {
                foreach ($applications as $application) {
                    if ($this->recentlyReminded($application->id, 'reminder_draft', $cooldown)) {
                        continue;
                    }
                    SendRecruitmentReminderJob::dispatch($application->id, 'reminder_draft');
                    $n++;
                }
            });

        return $n;
    }

    private function dispatchPreselectedReminders(int $cooldown, int $afterDays): int
    {
        $threshold = now()->subDays($afterDays);
        $n = 0;

        Application::query()
            ->where('status', 'preselected')
            ->whereNull('interview_score')
            ->where('updated_at', '<=', $threshold)
            ->whereDoesntHave('interviews')
            ->chunkById(50, function ($applications) use ($cooldown, &$n) {
                foreach ($applications as $application) {
                    if ($this->recentlyReminded($application->id, 'reminder_preselected', $cooldown)) {
                        continue;
                    }
                    SendRecruitmentReminderJob::dispatch($application->id, 'reminder_preselected');
                    $n++;
                }
            });

        return $n;
    }
}
