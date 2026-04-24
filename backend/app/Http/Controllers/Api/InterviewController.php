<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Interview;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InterviewController extends Controller
{
    public function index(Request $request)
    {
        $query = Interview::with(['application.candidate', 'evaluator'])->latest();

        if ($request->user()->role === 'candidat') {
            $query->whereHas('application', fn ($q) => $q->where('candidate_id', $request->user()->id));
        }

        return $query->get();
    }

    public function store(Request $request)
    {
        abort_unless(in_array($request->user()->role, ['chef_departement', 'enseignant'], true), 403, 'Acces interdit.');

        $data = $request->validate([
            'application_id' => ['required', 'exists:applications,id'],
            'teaching_score' => ['required', 'numeric', 'min:0', 'max:20'],
            'research_score' => ['required', 'numeric', 'min:0', 'max:20'],
            'communication_score' => ['required', 'numeric', 'min:0', 'max:20'],
            'comment' => ['nullable', 'string'],
        ]);

        $application = Application::findOrFail($data['application_id']);
        abort_unless(
            in_array($application->status, ['preselected', 'interviewed'], true),
            422,
            'L entretien n est possible que pour une candidature preselectionnee.'
        );

        $interview = Interview::create([
            ...$data,
            'evaluator_id' => $request->user()->id,
        ]);

        $this->refreshInterviewAverage((int) $data['application_id']);

        return $interview->load(['application.candidate', 'evaluator']);
    }

    public function show(Interview $interview)
    {
        return $interview->load(['application.candidate', 'evaluator']);
    }

    public function update(Request $request, Interview $interview)
    {
        abort_unless(in_array($request->user()->role, ['chef_departement', 'enseignant'], true), 403, 'Acces interdit.');
        abort_if($request->user()->role === 'enseignant' && $interview->evaluator_id !== $request->user()->id, 403, 'Impossible de modifier cette note.');

        $data = $request->validate([
            'teaching_score' => ['sometimes', 'numeric', 'min:0', 'max:20'],
            'research_score' => ['sometimes', 'numeric', 'min:0', 'max:20'],
            'communication_score' => ['sometimes', 'numeric', 'min:0', 'max:20'],
            'comment' => ['nullable', 'string'],
        ]);

        $interview->update($data);
        $this->refreshInterviewAverage($interview->application_id);

        return $interview->fresh()->load(['application.candidate', 'evaluator']);
    }

    public function destroy(Request $request, Interview $interview)
    {
        abort_unless(in_array($request->user()->role, ['chef_departement', 'enseignant'], true), 403, 'Acces interdit.');
        abort_if($request->user()->role === 'enseignant' && $interview->evaluator_id !== $request->user()->id, 403, 'Impossible de supprimer cette note.');

        $applicationId = $interview->application_id;
        $interview->delete();
        $this->refreshInterviewAverage($applicationId);

        return response()->json(['message' => 'Evaluation entretien supprimee.']);
    }

    private function refreshInterviewAverage(int $applicationId): void
    {
        $average = Interview::where('application_id', $applicationId)
            ->select(DB::raw('AVG((teaching_score + research_score + communication_score) / 3) as avg_score'))
            ->value('avg_score');

        Application::where('id', $applicationId)->update([
            'interview_score' => $average ? round((float) $average, 2) : null,
            'status' => $average ? 'interviewed' : 'preselected',
        ]);
    }
}
