<?php

namespace App\Services;

use App\Jobs\SendPreselectionMailJob;
use App\Jobs\SendResultMailJob;
use App\Models\Application;

class CandidateNotifier
{
    public static function notifyPreselected(Application $application): void
    {
        SendPreselectionMailJob::dispatch($application->id);
    }

    public static function notifyResult(Application $application, string $subject, string $body): void
    {
        SendResultMailJob::dispatch($application->id, $subject, $body);
    }
}
