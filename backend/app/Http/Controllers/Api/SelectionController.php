<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Services\CandidateNotifier;
use App\Services\NotificationService;
use Illuminate\Http\Request;

class SelectionController extends Controller
{
    public function __construct(private NotificationService $notifications) {}

    public function preselected(Request $request)
    {
        abort_if($request->user()->role === 'candidat', 403, 'Acces interdit.');

        return Application::with(['candidate', 'campaign'])
            ->where('status', 'preselected')
            ->when($request->query('campaign_id'), fn ($q, $id) => $q->where('campaign_id', $id))
            ->orderByDesc('preselection_score')
            ->get();
    }

    public function finalize(Request $request, Application $application)
    {
        abort_if($request->user()->role !== 'chef_departement', 403, 'Acces reserve au chef de departement.');

        $data = $request->validate([
            'status' => ['required', 'in:selected,rejected'],
            'final_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'message' => ['nullable', 'string'],
        ]);

        $application->update([
            'status' => $data['status'],
            'final_score' => $data['final_score'] ?? $application->interview_score ?? $application->preselection_score,
        ]);

        $subject = 'Resultat du recrutement';
        $body = $data['message'] ?? ($data['status'] === 'selected'
            ? 'Felicitation, vous etes retenu pour le poste.'
            : 'Merci pour votre candidature. Votre dossier n a pas ete retenu.');

        $application = $application->fresh(['candidate', 'campaign']);
        CandidateNotifier::notifyResult($application, $subject, $body);

        if ($application->candidate) {
            $this->notifications->notify(
                $application->candidate,
                'final_result',
                $subject,
                $body,
                ['application_id' => $application->id, 'status' => $data['status']]
            );
        }

        return $application;
    }
}
