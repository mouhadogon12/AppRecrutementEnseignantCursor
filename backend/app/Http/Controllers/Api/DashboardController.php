<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\ApplicationDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        abort_if($request->user()->role === 'candidat', 403, 'Acces interdit.');

        $campaignId = $request->query('campaign_id');

        $base = Application::query()->when($campaignId, fn ($q) => $q->where('campaign_id', $campaignId));

        $byStatus = (clone $base)
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        $total = (clone $base)->count();

        $avgPreselection = (clone $base)->whereNotNull('preselection_score')->avg('preselection_score');
        $avgInterview = (clone $base)->whereNotNull('interview_score')->avg('interview_score');
        $avgFinal = (clone $base)->whereNotNull('final_score')->avg('final_score');

        $articlesSum = (clone $base)
            ->selectRaw('coalesce(sum(conference_articles + review_articles), 0) as s')
            ->value('s');

        $documentsCount = ApplicationDocument::whereHas('application', function ($q) use ($campaignId) {
            if ($campaignId) {
                $q->where('campaign_id', $campaignId);
            }
        })->count();

        return response()->json([
            'total_applications' => $total,
            'by_status' => $byStatus,
            'averages' => [
                'preselection_score' => $avgPreselection !== null ? round((float) $avgPreselection, 2) : null,
                'interview_score' => $avgInterview !== null ? round((float) $avgInterview, 2) : null,
                'final_score' => $avgFinal !== null ? round((float) $avgFinal, 2) : null,
            ],
            'total_articles_sum' => (int) $articlesSum,
            'documents_uploaded_total' => $documentsCount,
        ]);
    }
}
