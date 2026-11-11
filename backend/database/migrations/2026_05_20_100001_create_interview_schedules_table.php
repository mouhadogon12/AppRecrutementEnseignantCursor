<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('interview_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->dateTime('scheduled_at');
            $table->string('location');
            $table->enum('status', ['planned', 'completed', 'cancelled'])->default('planned');
            $table->timestamp('convocation_sent_at')->nullable();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('interview_schedule_jury', function (Blueprint $table) {
            $table->id();
            $table->foreignId('interview_schedule_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unique(['interview_schedule_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('interview_schedule_jury');
        Schema::dropIfExists('interview_schedules');
    }
};
