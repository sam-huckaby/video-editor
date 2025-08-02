<?php

namespace App\Http\Controllers;

use App\Jobs\ProcessTranscriptionJob;
use App\Models\Transcription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class TranscriptionController extends Controller
{
    public function index()
    {
        $transcriptions = auth()->user()->transcriptions()
            ->select(['id', 'original_filename', 'status', 'error_message', 'created_at'])
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('transcribe', [
            'transcriptions' => $transcriptions,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'video' => 'required|file|mimes:mp4,mov,avi,wmv|max:102400', // 100MB max
        ]);

        $file = $request->file('video');
        $filename = time() . '_' . $file->getClientOriginalName();
        $path = $file->storeAs('videos', $filename, 'public');

        $transcription = Transcription::create([
            'user_id' => auth()->id(),
            'video_path' => $path,
            'original_filename' => $file->getClientOriginalName(),
            'status' => 'pending',
        ]);

        ProcessTranscriptionJob::dispatch($transcription);

        return redirect()->back()->with('success', 'Video uploaded successfully. Transcription is being processed.');
    }

    public function show(Transcription $transcription)
    {
        $this->authorize('view', $transcription);

        return Inertia::render('transcribe-view', [
            'transcription' => $transcription,
            'videoUrl' => route('video.stream', ['transcription' => $transcription]),
        ]);
    }

    public function destroy(Transcription $transcription)
    {
        $this->authorize('delete', $transcription);

        Storage::disk('public')->delete($transcription->video_path);
        $transcription->delete();

        return redirect()->back()->with('success', 'Transcription deleted successfully.');
    }
}
