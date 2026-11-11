<?php

namespace App\Services;

use App\Models\Application;

class ScoringService
{
    public function compute(Application $application): array
    {
        $weights = config('recruitment.scoring_weights');

        $doctoratScore = filled($application->doctorat)
            ? (float) $weights['doctorat']
            : 0.0;

        $hdrScore = filled($application->hdr_ou_these_etat)
            ? (float) $weights['hdr']
            : 0.0;

        $articlesTotal = (int) $application->conference_articles + (int) $application->review_articles;
        $articlesScore = min(
            (int) $application->conference_articles * (float) $weights['conference_article_points']
                + (int) $application->review_articles * (float) $weights['review_article_points'],
            (float) $weights['articles_cap']
        );

        $teachingScore = min(
            (int) $application->annees_enseignement * (float) $weights['teaching_year_points'],
            (float) $weights['teaching_cap']
        );

        $polyvalenceScore = $this->textScore($application->polyvalence, (float) $weights['polyvalence']);
        $networkScore = $this->textScore($application->reseau_chercheurs, (float) $weights['reseau']);

        $breakdown = [
            'grade_academique' => round($doctoratScore + $hdrScore, 2),
            'publications' => round($articlesScore, 2),
            'experience_enseignement' => round($teachingScore, 2),
            'polyvalence' => round($polyvalenceScore, 2),
            'reseau_chercheurs' => round($networkScore, 2),
        ];

        $total = min(100, round(array_sum($breakdown), 2));

        return [
            'total' => $total,
            'breakdown' => $breakdown,
            'details' => [
                'doctorat' => $doctoratScore,
                'hdr' => $hdrScore,
                'articles_count' => $articlesTotal,
                'annees_enseignement' => (int) $application->annees_enseignement,
            ],
        ];
    }

    public function applyToApplication(Application $application): array
    {
        $result = $this->compute($application);

        $application->update([
            'preselection_score' => $result['total'],
            'scoring_breakdown' => $result['breakdown'],
        ]);

        return $result;
    }

    private function textScore(?string $text, float $max): float
    {
        if (! filled($text)) {
            return 0.0;
        }

        $length = strlen(trim($text));

        if ($length >= 120) {
            return $max;
        }

        if ($length >= 50) {
            return round($max * 0.7, 2);
        }

        if ($length >= 20) {
            return round($max * 0.4, 2);
        }

        return round($max * 0.15, 2);
    }
}
