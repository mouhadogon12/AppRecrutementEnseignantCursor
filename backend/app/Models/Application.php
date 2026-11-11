<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Application extends Model
{
    use HasFactory;

    protected $fillable = [
        'campaign_id',
        'candidate_id',
        'status',
        'doctorat',
        'hdr_ou_these_etat',
        'annees_enseignement',
        'polyvalence',
        'reseau_chercheurs',
        'conference_articles',
        'review_articles',
        'evaluation_note',
        'preselection_score',
        'scoring_breakdown',
        'interview_score',
        'final_score',
    ];

    protected function casts(): array
    {
        return [
            'scoring_breakdown' => 'array',
        ];
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    public function candidate(): BelongsTo
    {
        return $this->belongsTo(User::class, 'candidate_id');
    }

    public function interviews(): HasMany
    {
        return $this->hasMany(Interview::class);
    }

    public function interviewSchedules(): HasMany
    {
        return $this->hasMany(InterviewSchedule::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(ApplicationDocument::class);
    }
}
