<?php

namespace App\Jobs;

use App\Models\Transcription;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use OpenAI;

class ProcessTranscriptionJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Transcription $transcription
    ) {}

    public function handle(): void
    {
        try {
            $this->transcription->update(['status' => 'processing']);

            $client = OpenAI::client(config('services.openai.api_key'));

            $videoPath = Storage::disk('public')->path($this->transcription->video_path);

            // Extract audio from video (you may need to install FFmpeg)
            $audioPath = $this->extractAudio($videoPath);

            $response = $client->audio()->transcribe([
                'model' => 'whisper-1',
                'file' => fopen($audioPath, 'r'),
                'response_format' => 'verbose_json',
                'timestamp_granularities' => ['word'],
            ]);

            $transcriptionData = [
                'text' => $response->text,
                'words' => collect($response->words)->map(function ($word) {
                    return [
                        'word' => $word->word,
                        'start' => $word->start,
                        'end' => $word->end,
                    ];
                })->toArray(),
            ];

            $this->transcription->update([
                'transcription_data' => $transcriptionData,
                'status' => 'completed',
            ]);

            // Clean up temporary audio file
            if (file_exists($audioPath)) {
                unlink($audioPath);
            }
        } catch (\Exception $e) {
            $errorMessage = $e->getMessage();
            Log::error('Transcription failed: ' . $errorMessage, [
                'transcription_id' => $this->transcription->id,
                'exception' => $e,
            ]);
            
            $this->transcription->update([
                'status' => 'failed',
                'error_message' => $errorMessage,
            ]);
        }
    }

    private function extractAudio(string $videoPath): string
    {
        // Check if FFmpeg is available
        exec('which ffmpeg', $output, $returnCode);
        if ($returnCode !== 0) {
            throw new \Exception('FFmpeg is not installed. Please install FFmpeg to extract audio from videos.');
        }

        $audioPath = storage_path('app/temp/' . uniqid() . '.mp3');

        // Ensure temp directory exists
        if (!is_dir(dirname($audioPath))) {
            mkdir(dirname($audioPath), 0755, true);
        }

        // Use FFmpeg to extract audio
        $command = "ffmpeg -i " . escapeshellarg($videoPath) . " -vn -acodec mp3 -ab 192k -ar 44100 -f mp3 " . escapeshellarg($audioPath) . " 2>&1";

        exec($command, $output, $returnCode);

        if ($returnCode !== 0) {
            throw new \Exception('Failed to extract audio from video. FFmpeg output: ' . implode("\n", $output));
        }

        if (!file_exists($audioPath)) {
            throw new \Exception('Audio extraction completed but output file was not created.');
        }

        return $audioPath;
    }
}
