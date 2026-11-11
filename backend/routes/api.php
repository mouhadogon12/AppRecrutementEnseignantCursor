<?php

use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\ApplicationDocumentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CampaignController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\InterviewController;
use App\Http\Controllers\Api\InterviewScheduleController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PreselectionController;
use App\Http\Controllers\Api\SelectionController;
use App\Http\Controllers\Api\StaffController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/refresh', [AuthController::class, 'refresh']);

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markRead']);

    Route::get('/interview-schedules', [InterviewScheduleController::class, 'index']);
    Route::get('/interview-schedules/{interview_schedule}', [InterviewScheduleController::class, 'show']);

    Route::apiResource('campaigns', CampaignController::class);

    Route::get('/applications/{application}/completeness', [ApplicationController::class, 'completeness']);
    Route::get('/applications/{application}/documents', [ApplicationDocumentController::class, 'index']);
    Route::post('/applications/{application}/documents', [ApplicationDocumentController::class, 'store']);
    Route::get('/applications/{application}/documents/{document}/download', [ApplicationDocumentController::class, 'download']);
    Route::delete('/applications/{application}/documents/{document}', [ApplicationDocumentController::class, 'destroy']);

    Route::apiResource('applications', ApplicationController::class);

    Route::middleware('role:enseignant,chef_departement')->group(function () {
        Route::get('/staff', [StaffController::class, 'index']);
        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
        Route::get('/preselected', [SelectionController::class, 'preselected']);
        Route::post('/applications/{application}/compute-score', [PreselectionController::class, 'computeScore']);
        Route::apiResource('interviews', InterviewController::class);
    });

    Route::middleware('role:chef_departement')->group(function () {
        Route::post('/applications/{application}/preselect', [PreselectionController::class, 'preselect']);
        Route::post('/applications/{application}/finalize', [SelectionController::class, 'finalize']);
        Route::post('/interview-schedules', [InterviewScheduleController::class, 'store']);
        Route::put('/interview-schedules/{interview_schedule}', [InterviewScheduleController::class, 'update']);
        Route::post('/interview-schedules/{interview_schedule}/resend-convocations', [InterviewScheduleController::class, 'resendConvocations']);
    });
});
