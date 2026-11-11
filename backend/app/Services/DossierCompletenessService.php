<?php

namespace App\Services;

use App\Models\Application;

class DossierCompletenessService
{
    public function assess(Application $application): array
    {
        $application->loadMissing('documents');

        $requiredFields = config('recruitment.required_fields', []);
        $requiredDocs = config('recruitment.required_document_kinds', ['cv', 'doctorat']);

        $missingFields = [];
        $fieldChecks = [];

        foreach ($requiredFields as $field => $label) {
            $value = $application->{$field};
            $ok = match ($field) {
                'doctorat' => filled($value),
                'annees_enseignement' => $value !== null && $value >= 0,
                'conference_articles', 'review_articles' => true,
                'polyvalence', 'reseau_chercheurs' => filled($value) && strlen(trim((string) $value)) >= 20,
                default => filled($value),
            };
            $fieldChecks[] = ['key' => $field, 'label' => $label, 'ok' => $ok];
            if (! $ok) {
                $missingFields[] = $label;
            }
        }

        $hasArticles = ($application->conference_articles + $application->review_articles) > 0;
        if (! $hasArticles) {
            $missingFields[] = 'Au moins un article declare';
            $fieldChecks[] = ['key' => 'articles', 'label' => 'Publications', 'ok' => false];
        } else {
            $fieldChecks[] = ['key' => 'articles', 'label' => 'Publications', 'ok' => true];
        }

        $uploadedKinds = $application->documents->pluck('kind')->unique()->values()->all();
        $missingDocuments = [];
        $docChecks = [];

        foreach ($requiredDocs as $kind) {
            $ok = in_array($kind, $uploadedKinds, true);
            $docChecks[] = ['kind' => $kind, 'label' => $this->docLabel($kind), 'ok' => $ok];
            if (! $ok) {
                $missingDocuments[] = $this->docLabel($kind);
            }
        }

        $totalChecks = count($fieldChecks) + count($docChecks);
        $passed = collect($fieldChecks)->where('ok', true)->count()
            + collect($docChecks)->where('ok', true)->count();
        $percent = $totalChecks > 0 ? (int) round(($passed / $totalChecks) * 100) : 0;

        $isComplete = $missingFields === [] && $missingDocuments === [];

        return [
            'is_complete' => $isComplete,
            'completion_percent' => $percent,
            'missing_fields' => $missingFields,
            'missing_documents' => $missingDocuments,
            'field_checks' => $fieldChecks,
            'document_checks' => $docChecks,
            'can_submit' => $isComplete,
        ];
    }

    public function assertCanSubmit(Application $application): void
    {
        $report = $this->assess($application);
        abort_unless(
            $report['can_submit'],
            422,
            'Dossier incomplet : '.implode(', ', array_merge($report['missing_fields'], $report['missing_documents']))
        );
    }

    private function docLabel(string $kind): string
    {
        return match ($kind) {
            'cv' => 'CV (PDF)',
            'doctorat' => 'Doctorat (PDF)',
            'hdr' => 'HDR / These (PDF)',
            'articles' => 'Articles (PDF)',
            default => strtoupper($kind).' (PDF)',
        };
    }
}
