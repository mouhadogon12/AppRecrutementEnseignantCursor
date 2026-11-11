<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Services\CandidateNotifier;
use App\Services\NotificationService;
use App\Services\ScoringService;
use Illuminate\Http\Request;

class PreselectionController extends Controller
{
    public function __construct(
        private ScoringService $scoringService,
        private NotificationService $notifications,
    ) {}

    public function computeScore(Application $application)
    {
        $result = $this->scoringService->applyToApplication($application);

        return [
            'application_id' => $application->id,
            'preselection_score' => $result['total'],
            'breakdown' => $result['breakdown'],
            'details' => $result['details'],
        ];
    }

    public function preselect(Request $request, Application $application)
    {
        $threshold = (float) config('recruitment.preselection_threshold', 50);
        $autoScore = $request->boolean('auto_score', true);

        if ($autoScore || $application->preselection_score === null) {
            $this->scoringService->applyToApplication($application->fresh());
            $application->refresh();
        }

        abort_if(
            $application->preselection_score < $threshold,
            422,
            'Score insuffisant pour la preselection (seuil '.$threshold.').'
        );

        $previous = $application->status;
        $application->update(['status' => 'preselected']);

        if ($previous !== 'preselected') {
            $application->load(['candidate', 'campaign']);
            CandidateNotifier::notifyPreselected($application);
            if ($application->candidate) {
                $this->notifications->notify(
                    $application->candidate,
                    'preselected',
                    'Preselection',
                    'Vous etes preselectionne pour '.$application->campaign?->title.'. Score : '.$application->preselection_score.'/100.',
                    ['application_id' => $application->id]
                );
            }
        }

        return $application->fresh()->load(['candidate', 'campaign', 'documents']);
    }
}
