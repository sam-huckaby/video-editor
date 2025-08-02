<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transcription extends Model
{
    protected $fillable = [
        'user_id',
        'video_path',
        'original_filename',
        'transcription_data',
        'status',
        'error_message',
    ];

    protected $casts = [
        'transcription_data' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getVideoFilenameAttribute(): string
    {
        return basename($this->video_path);
    }
}
