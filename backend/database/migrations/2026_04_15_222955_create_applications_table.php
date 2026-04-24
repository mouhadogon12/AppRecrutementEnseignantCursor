<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained()->cascadeOnDelete();
            $table->foreignId('candidate_id')->constrained('users')->cascadeOnDelete();
            $table->enum('status', ['draft', 'submitted', 'complete', 'incomplete', 'preselected', 'interviewed', 'selected', 'rejected'])->default('draft');
            $table->string('doctorat')->nullable();
            $table->string('hdr_ou_these_etat')->nullable();
            $table->unsignedInteger('annees_enseignement')->default(0);
            $table->text('polyvalence')->nullable();
            $table->text('reseau_chercheurs')->nullable();
            $table->unsignedInteger('conference_articles')->default(0);
            $table->unsignedInteger('review_articles')->default(0);
            $table->text('evaluation_note')->nullable();
            $table->decimal('preselection_score', 5, 2)->nullable();
            $table->decimal('interview_score', 5, 2)->nullable();
            $table->decimal('final_score', 5, 2)->nullable();
            $table->timestamps();

            $table->unique(['campaign_id', 'candidate_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
