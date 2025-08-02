<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('transcribe', [App\Http\Controllers\TranscriptionController::class, 'index'])->name('transcribe');
    Route::post('transcribe', [App\Http\Controllers\TranscriptionController::class, 'store']);
    Route::get('transcribe/{transcription}', [App\Http\Controllers\TranscriptionController::class, 'show'])->name('transcribe.show');
    Route::delete('transcribe/{transcription}', [App\Http\Controllers\TranscriptionController::class, 'destroy'])->name('transcribe.destroy');
    
    // Video streaming routes
    Route::get('video/{transcription}', [App\Http\Controllers\VideoController::class, 'stream'])->name('video.stream');
    Route::get('video/file/{filename}', [App\Http\Controllers\VideoController::class, 'streamByFilename'])->name('video.stream.file');
    
    // Chunked upload routes
    Route::post('api/upload-chunk', [App\Http\Controllers\ChunkedUploadController::class, 'uploadChunk'])->name('upload.chunk');
    Route::post('api/cleanup-chunks', [App\Http\Controllers\ChunkedUploadController::class, 'cleanupChunks'])->name('upload.cleanup');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
