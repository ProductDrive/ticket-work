<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\ScanController;
use App\Http\Controllers\Api\DeviceTokenController;
use App\Http\Controllers\Api\SubscriptionController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('events', EventController::class);
    Route::get('/events/{event}/tickets', [TicketController::class, 'index']);
    Route::post('/events/{event}/tickets', [TicketController::class, 'store']);
    Route::post('/events/{event}/tickets/bulk', [TicketController::class, 'bulkStore']);
    Route::get('/events/{event}/scan-logs', [ScanController::class, 'eventLogs']);

    Route::get('/tickets/{ticket}', [TicketController::class, 'show']);
    Route::get('/tickets/{ticket}/pdf', [TicketController::class, 'downloadPdf']);
    Route::delete('/tickets/{ticket}', [TicketController::class, 'destroy']);
    Route::post('/tickets/{ticket}/share/email', [TicketController::class, 'shareEmail']);
    Route::post('/tickets/{ticket}/share/whatsapp', [TicketController::class, 'shareWhatsApp']);

    Route::post('/tickets/scan', [ScanController::class, 'scan']);
    Route::get('/scan-logs', [ScanController::class, 'index']);

    Route::post('/devices/register', [DeviceTokenController::class, 'register']);
    Route::post('/devices/unregister', [DeviceTokenController::class, 'unregister']);

    Route::get('/plans', [SubscriptionController::class, 'plans']);
    Route::get('/subscription', [SubscriptionController::class, 'current']);
    Route::post('/subscriptions/upgrade', [SubscriptionController::class, 'upgrade']);
});
