<?php

return [

    'reminder_cooldown_days' => (int) env('RECRUITMENT_REMINDER_COOLDOWN_DAYS', 7),

    'draft_reminder_days_before_close' => (int) env('RECRUITMENT_DRAFT_DAYS_BEFORE_CLOSE', 7),

    'preselected_reminder_after_days' => (int) env('RECRUITMENT_PRESELECTED_REMINDER_AFTER_DAYS', 5),

];
