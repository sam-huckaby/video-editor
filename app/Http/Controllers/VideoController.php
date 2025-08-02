<?php

namespace App\Http\Controllers;

use App\Models\Transcription;
use Iman\Streamer\VideoStreamer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class VideoController extends Controller
{
    public function stream(Request $request, Transcription $transcription)
    {
        // Authorization check - ensure user can view this transcription
        $this->authorize('view', $transcription);

        // Get the video file path
        $videoPath = Storage::disk('public')->path($transcription->video_path);

        // Check if file exists
        if (!file_exists($videoPath)) {
            abort(404, 'Video file not found');
        }

        // Stream the video with proper HTTP range support
        VideoStreamer::streamFile($videoPath);
    }

    public function streamByFilename(Request $request, $filename)
    {
        // Basic security check - prevent path traversal
        if (str_contains($filename, '..') || str_contains($filename, '/')) {
            abort(403, 'Invalid filename');
        }

        // Get the video file path
        $videoPath = Storage::disk('public')->path($filename);

        // Check if file exists
        if (!file_exists($videoPath)) {
            abort(404, 'Video file not found');
        }

        // Stream the video with proper HTTP range support
        VideoStreamer::streamFile($videoPath);
    }
}