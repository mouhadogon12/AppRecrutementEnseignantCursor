<?php

use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\ApplicationDocumentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CampaignController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\InterviewController;
use App\Http\Controllers\Api\SelectionController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

    Route::apiResource('campaigns', CampaignController::class);

    Route::get('/applications/{application}/documents', [ApplicationDocumentController::class, 'index']);
    Route::post('/applications/{application}/documents', [ApplicationDocumentController::class, 'store']);
    Route::get('/applications/{application}/documents/{document}/download', [ApplicationDocumentController::class, 'download']);
    Route::delete('/applications/{application}/documents/{document}', [ApplicationDocumentController::class, 'destroy']);

    Route::apiResource('applications', ApplicationController::class);
    Route::apiResource('interviews', InterviewController::class);

    Route::get('/preselected', [SelectionController::class, 'preselected']);
    Route::post('/applications/{application}/finalize', [SelectionController::class, 'finalize']);
});
