<?php

namespace App\Http\Controllers;

use App\Jobs\ProcessTranscriptionJob;
use App\Models\Transcription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Pion\Laravel\ChunkUpload\Exceptions\UploadMissingFileException;
use Pion\Laravel\ChunkUpload\Handler\AbstractHandler;
use Pion\Laravel\ChunkUpload\Handler\HandlerFactory;
use Pion\Laravel\ChunkUpload\Receiver\FileReceiver;

class ChunkedUploadController extends Controller
{
    public function uploadChunk(Request $request)
    {
        try {
            // Create the file receiver
            $receiver = new FileReceiver('file', $request, HandlerFactory::classFromRequest($request));

            // Check if the upload is success, throw exception or return response you need
            if ($receiver->isUploaded() === false) {
                throw new UploadMissingFileException();
            }

            // Receive the file
            $save = $receiver->receive();

            // Check if the upload has finished (in chunk mode it will send smaller files)
            if ($save->isFinished()) {
                // Save the file and perform any other actions
                return $this->saveFile($save->getFile(), $request);
            }

            // We are in chunk mode, lets send the current progress
            $handler = $save->handler();
            return response()->json([
                'done' => $handler->getPercentageDone(),
                'status' => true
            ]);

        } catch (\Exception $e) {
            Log::error('Chunked upload error: ' . $e->getMessage(), [
                'file' => $request->input('original_name'),
                'user_id' => auth()->id(),
                'exception' => $e
            ]);
            
            return response()->json([
                'status' => false,
                'message' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    protected function saveFile($file, Request $request)
    {
        $fileName = $this->createFilename($file, $request);
        
        // Store the file in the videos directory
        $finalPath = storage_path('app/public/videos/' . $fileName);
        
        // Ensure the directory exists
        if (!is_dir(dirname($finalPath))) {
            mkdir(dirname($finalPath), 0755, true);
        }
        
        // Move the uploaded file to final location
        $file->move(dirname($finalPath), basename($finalPath));

        // Create transcription record
        $transcription = Transcription::create([
            'user_id' => auth()->id(),
            'video_path' => 'videos/' . $fileName,
            'original_filename' => $request->input('original_name', $fileName),
            'status' => 'pending',
        ]);

        // Dispatch transcription job
        ProcessTranscriptionJob::dispatch($transcription);

        return response()->json([
            'status' => true,
            'message' => 'Upload successful',
            'transcription_id' => $transcription->id,
            'path' => 'videos/' . $fileName
        ]);
    }

    protected function createFilename($file, Request $request)
    {
        $extension = $file->getClientOriginalExtension();
        $originalName = $request->input('original_name', $file->getClientOriginalName());
        
        // Create a unique filename to avoid conflicts
        $filename = time() . '_' . preg_replace('/[^A-Za-z0-9\-_\.]/', '_', $originalName);
        
        // Ensure it has the correct extension
        if (!str_ends_with(strtolower($filename), '.' . strtolower($extension))) {
            $filename .= '.' . $extension;
        }
        
        return $filename;
    }

    public function cleanupChunks(Request $request)
    {
        try {
            $uploadId = $request->input('upload_id');
            
            if (!$uploadId) {
                return response()->json(['status' => false, 'message' => 'Upload ID required'], 400);
            }

            // Clean up any temporary chunks for this upload
            $chunkPath = storage_path('app/chunks/' . $uploadId);
            if (is_dir($chunkPath)) {
                $this->deleteDirectory($chunkPath);
            }

            return response()->json(['status' => true, 'message' => 'Chunks cleaned up']);
            
        } catch (\Exception $e) {
            Log::error('Chunk cleanup error: ' . $e->getMessage());
            return response()->json(['status' => false, 'message' => 'Cleanup failed'], 500);
        }
    }

    private function deleteDirectory($dir)
    {
        if (!is_dir($dir)) {
            return;
        }

        $files = array_diff(scandir($dir), ['.', '..']);
        
        foreach ($files as $file) {
            $path = $dir . DIRECTORY_SEPARATOR . $file;
            is_dir($path) ? $this->deleteDirectory($path) : unlink($path);
        }
        
        rmdir($dir);
    }
}
