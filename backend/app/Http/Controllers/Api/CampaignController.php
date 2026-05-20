<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CampaignController extends Controller
{
    private function ensureChef(Request $request): void
    {
        abort_if($request->user()->role !== 'chef_departement', 403, 'Acces reserve au chef de departement.');
    }

    public function index()
    {
        return Campaign::withCount('applications')->latest()->get();
    }

    public function store(Request $request)
    {
        $this->ensureChef($request);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'open_date' => ['required', 'date'],
            'close_date' => ['required', 'date', 'after_or_equal:open_date'],
            'status' => ['required', Rule::in(['planned', 'open', 'closed'])],
        ]);

        return Campaign::create($data);
    }

    public function show(Campaign $campaign)
    {
        return $campaign->load('applications.candidate');
    }

    public function update(Request $request, Campaign $campaign)
    {
        $this->ensureChef($request);

        $openDate = $request->input('open_date', $campaign->open_date);

        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'open_date' => ['sometimes', 'date'],
            'close_date' => ['sometimes', 'date', 'after_or_equal:'.$openDate],
            'status' => ['sometimes', Rule::in(['planned', 'open', 'closed'])],
        ]);

        $campaign->update($data);

        return $campaign;
    }

    public function destroy(Request $request, Campaign $campaign)
    {
        $this->ensureChef($request);
        abort_if(
            $campaign->applications()->exists(),
            422,
            'Impossible de supprimer un appel qui contient deja des candidatures.'
        );
        $campaign->delete();

        return response()->json(['message' => 'Campagne supprimee.']);
    }
}
