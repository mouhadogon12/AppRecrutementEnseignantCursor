<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Application\StoreApplicationRequest;
use App\Models\Application;
use App\Models\Campaign;
use App\Services\CandidateNotifier;
use App\Services\DossierCompletenessService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ApplicationController extends Controller
{
    public function __construct(private DossierCompletenessService $completenessService) {}

    public function index(Request $request)
    {
        $with = ['campaign', 'candidate', 'documents', 'interviewSchedules.juryMembers'];
        if ($request->user()->role !== 'candidat') {
            $with[] = 'interviews.evaluator';
        }

        $query = Application::with($with);

        if ($request->user()->role === 'candidat') {
            $query->where('candidate_id', $request->user()->id)->orderByDesc('created_at');
        } else {
            $query->when($request->query('campaign_id'), fn ($q, $id) => $q->where('campaign_id', $id));

            if ($request->filled('status')) {
                $statuses = is_array($request->query('status'))
                    ? $request->query('status')
                    : explode(',', (string) $request->query('status'));
                $statuses = array_filter(array_map('trim', $statuses));
                if ($statuses !== []) {
                    $query->whereIn('status', $statuses);
                }
            }

            $query->when($request->query('min_preselection_score'), fn ($q, $v) => $q->where('preselection_score', '>=', $v))
                ->when($request->query('max_preselection_score'), fn ($q, $v) => $q->where('preselection_score', '<=', $v))
                ->when($request->query('min_interview_score'), fn ($q, $v) => $q->where('interview_score', '>=', $v))
                ->when($request->query('max_interview_score'), fn ($q, $v) => $q->where('interview_score', '<=', $v))
                ->when($request->query('min_final_score'), fn ($q, $v) => $q->where('final_score', '>=', $v))
                ->when($request->query('max_final_score'), fn ($q, $v) => $q->where('final_score', '<=', $v))
                ->when($request->query('min_articles'), function ($q, $v) {
                    $q->whereRaw('(conference_articles + review_articles) >= ?', [(int) $v]);
                })
                ->when($request->query('min_enseignement'), fn ($q, $v) => $q->where('annees_enseignement', '>=', $v));

            $search = $request->query('q');
            if ($search) {
                $query->whereHas('candidate', function ($q) use ($search) {
                    $q->where('name', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%');
                });
            }

            $sort = $request->query('sort', 'created_at');
            $order = strtolower((string) $request->query('order', 'desc')) === 'asc' ? 'asc' : 'desc';
            $allowedSorts = [
                'created_at',
                'preselection_score',
                'interview_score',
                'final_score',
                'conference_articles',
                'review_articles',
                'annees_enseignement',
            ];
            if (in_array($sort, $allowedSorts, true)) {
                $query->orderBy($sort, $order);
            } else {
                $query->orderByDesc('created_at');
            }
        }

        return $query->get();
    }

    public function store(StoreApplicationRequest $request)
    {
        $data = $request->validated();

        $campaign = Campaign::findOrFail($data['campaign_id']);
        abort_if($campaign->status !== 'open', 422, 'La campagne est fermee.');
        $today = now()->toDateString();
        abort_if($today < $campaign->open_date, 422, 'Le depot n est pas encore ouvert.');
        abort_if($today > $campaign->close_date, 422, 'La date limite de depot est depassee.');

        $existing = Application::where('campaign_id', $campaign->id)
            ->where('candidate_id', $request->user()->id)
            ->first();

        if ($existing) {
            if ($data['status'] === 'submitted') {
                $existing->fill($data);
                $this->completenessService->assertCanSubmit($existing->load('documents'));
            }
            $existing->update($data);
            $fresh = $existing->fresh()->load(['campaign', 'candidate', 'documents']);

            return response()->json([
                ...$fresh->toArray(),
                'completeness' => $this->completenessService->assess($fresh),
            ]);
        }

        $application = Application::create([
            ...$data,
            'candidate_id' => $request->user()->id,
        ]);

        if ($data['status'] === 'submitted') {
            $this->completenessService->assertCanSubmit($application->load('documents'));
        }

        return $this->respondWithCompleteness($application->load(['campaign', 'candidate', 'documents']));
    }

    public function completeness(Request $request, Application $application)
    {
        $this->authorizeApplicationView($request, $application);

        return $this->completenessService->assess($application->load('documents'));
    }

    public function show(Request $request, Application $application)
    {
        $this->authorizeApplicationView($request, $application);

        $application->load(['campaign', 'candidate', 'interviews.evaluator', 'documents', 'interviewSchedules.juryMembers']);

        return [
            ...$application->toArray(),
            'completeness' => $this->completenessService->assess($application),
        ];
    }

    public function update(Request $request, Application $application)
    {
        if ($request->user()->role === 'candidat') {
            abort_if($application->candidate_id !== $request->user()->id, 403, 'Acces interdit.');
            $data = $request->validate([
                'doctorat' => ['nullable', 'string', 'max:255'],
                'hdr_ou_these_etat' => ['nullable', 'string', 'max:255'],
                'annees_enseignement' => ['sometimes', 'integer', 'min:0'],
                'polyvalence' => ['nullable', 'string'],
                'reseau_chercheurs' => ['nullable', 'string'],
                'conference_articles' => ['sometimes', 'integer', 'min:0'],
                'review_articles' => ['sometimes', 'integer', 'min:0'],
                'status' => ['sometimes', Rule::in(['draft', 'submitted'])],
            ]);

            if (($data['status'] ?? null) === 'submitted') {
                $application->fill($data);
                $this->completenessService->assertCanSubmit($application->load('documents'));
            }

            $application->update($data);
        } elseif ($request->user()->role === 'enseignant') {
            $data = $request->validate([
                'preselection_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
                'evaluation_note' => ['nullable', 'string'],
                'status' => ['sometimes', Rule::in(['complete', 'incomplete'])],
            ]);
            $application->update($data);
        } elseif ($request->user()->role === 'chef_departement') {
            $previousStatus = $application->status;
            $data = $request->validate([
                'status' => ['sometimes', Rule::in(['complete', 'incomplete', 'preselected', 'interviewed', 'selected', 'rejected'])],
                'preselection_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
                'evaluation_note' => ['nullable', 'string'],
            ]);
            $application->update($data);
            $application->refresh();
            if ($previousStatus !== 'preselected' && $application->status === 'preselected') {
                CandidateNotifier::notifyPreselected($application->load(['candidate', 'campaign']));
            }
        } else {
            abort(403, 'Acces interdit.');
        }

        return $application->fresh()->load(['campaign', 'candidate', 'documents', 'interviews.evaluator', 'interviewSchedules.juryMembers']);
    }

    public function destroy(Request $request, Application $application)
    {
        abort_if($request->user()->role !== 'candidat', 403, 'Action reservee au candidat.');
        abort_if($application->candidate_id !== $request->user()->id, 403, 'Acces interdit.');
        $application->delete();

        return response()->json(['message' => 'Candidature supprimee.']);
    }

    private function authorizeApplicationView(Request $request, Application $application): void
    {
        if ($request->user()->role === 'candidat' && $application->candidate_id !== $request->user()->id) {
            abort(403, 'Acces interdit.');
        }
    }

    private function respondWithCompleteness(Application $application)
    {
        return response()->json([
            ...$application->toArray(),
            'completeness' => $this->completenessService->assess($application),
        ], $application->wasRecentlyCreated ? 201 : 200);
    }
}
