<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Broadcast;

Broadcast::routes(['middleware' => ['auth:api']]);

Route::post('/register', [App\Http\Controllers\AuthController::class, 'register']);
Route::post('/login', [App\Http\Controllers\AuthController::class, 'login']);
Route::post('/refresh-token', [App\Http\Controllers\AuthController::class, 'refresh']);

Route::middleware('auth:api')->group(function () {
    Route::post('/logout', [App\Http\Controllers\AuthController::class, 'logout']);
    Route::get('/user', [App\Http\Controllers\AuthController::class, 'user']);
    
    Route::post('/chat/send', [App\Http\Controllers\ChatController::class, 'sendMessage']);
    Route::get('/chat/unread-counts', [App\Http\Controllers\ChatController::class, 'getUnreadCounts']);
    Route::get('/chat/{userId}', [App\Http\Controllers\ChatController::class, 'getMessages']);
    Route::get('/users', [App\Http\Controllers\UserController::class, 'index']);
});
