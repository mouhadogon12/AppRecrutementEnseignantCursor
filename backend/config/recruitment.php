<?php

return [

    'reminder_cooldown_days' => (int) env('RECRUITMENT_REMINDER_COOLDOWN_DAYS', 7),

    'draft_reminder_days_before_close' => (int) env('RECRUITMENT_DRAFT_DAYS_BEFORE_CLOSE', 7),

    'preselected_reminder_after_days' => (int) env('RECRUITMENT_PRESELECTED_REMINDER_AFTER_DAYS', 5),

    'preselection_threshold' => (float) env('RECRUITMENT_PRESELECTION_THRESHOLD', 50),

    'required_fields' => [
        'doctorat' => 'Doctorat renseigne',
        'polyvalence' => 'Polyvalence (min. 20 caracteres)',
        'reseau_chercheurs' => 'Reseau de chercheurs (min. 20 caracteres)',
    ],

    'required_document_kinds' => ['cv', 'doctorat'],

    'scoring_weights' => [
        'doctorat' => 15,
        'hdr' => 10,
        'conference_article_points' => 2,
        'review_article_points' => 3,
        'articles_cap' => 25,
        'teaching_year_points' => 3,
        'teaching_cap' => 20,
        'polyvalence' => 15,
        'reseau' => 15,
    ],

];
