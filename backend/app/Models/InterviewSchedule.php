<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class InterviewSchedule extends Model
{
    protected $fillable = [
        'application_id',
        'scheduled_at',
        'location',
        'status',
        'convocation_sent_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
            'convocation_sent_at' => 'datetime',
        ];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function juryMembers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'interview_schedule_jury');
    }
}
