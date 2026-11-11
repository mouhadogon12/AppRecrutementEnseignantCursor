<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\InterviewSchedule;
use App\Services\EntretienService;
use Illuminate\Http\Request;

class InterviewScheduleController extends Controller
{
    public function __construct(private EntretienService $entretienService) {}

    public function index(Request $request)
    {
        $query = InterviewSchedule::with(['application.candidate', 'application.campaign', 'juryMembers', 'creator'])
            ->latest('scheduled_at');

        if ($request->user()->role === 'candidat') {
            $query->whereHas('application', fn ($q) => $q->where('candidate_id', $request->user()->id));
        } elseif ($request->user()->role === 'enseignant') {
            $query->where(function ($q) use ($request) {
                $q->whereHas('juryMembers', fn ($j) => $j->where('users.id', $request->user()->id))
                    ->orWhere('created_by', $request->user()->id);
            });
        }

        return $query->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'application_id' => ['required', 'exists:applications,id'],
            'scheduled_at' => ['required', 'date', 'after:now'],
            'location' => ['required', 'string', 'max:255'],
            'jury_user_ids' => ['required', 'array', 'min:1'],
            'jury_user_ids.*' => ['integer', 'exists:users,id'],
        ]);

        $application = Application::findOrFail($data['application_id']);

        return $this->entretienService->schedule(
            $application,
            $data['scheduled_at'],
            $data['location'],
            $data['jury_user_ids'],
            $request->user(),
        );
    }

    public function show(InterviewSchedule $interviewSchedule)
    {
        return $interviewSchedule->load(['application.candidate', 'application.campaign', 'juryMembers', 'creator']);
    }

    public function update(Request $request, InterviewSchedule $interviewSchedule)
    {
        $data = $request->validate([
            'scheduled_at' => ['sometimes', 'date', 'after:now'],
            'location' => ['sometimes', 'string', 'max:255'],
            'status' => ['sometimes', 'in:planned,completed,cancelled'],
            'jury_user_ids' => ['sometimes', 'array', 'min:1'],
            'jury_user_ids.*' => ['integer', 'exists:users,id'],
        ]);

        if (isset($data['jury_user_ids'])) {
            $interviewSchedule->juryMembers()->sync($data['jury_user_ids']);
            unset($data['jury_user_ids']);
        }

        $interviewSchedule->update($data);

        return $interviewSchedule->fresh()->load(['application.candidate', 'application.campaign', 'juryMembers', 'creator']);
    }

    public function resendConvocations(InterviewSchedule $interviewSchedule)
    {
        $this->entretienService->sendConvocations($interviewSchedule);

        return response()->json(['message' => 'Convocations renvoyees.']);
    }
}
