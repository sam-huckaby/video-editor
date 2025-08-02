<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class CleanupOldChunks extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'chunks:cleanup {--hours=24 : Delete chunks older than this many hours}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean up old chunk upload files';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $hours = $this->option('hours');
        $chunkPath = storage_path('app/chunks');
        
        if (!is_dir($chunkPath)) {
            $this->info('No chunks directory found.');
            return 0;
        }

        $cutoffTime = time() - ($hours * 3600);
        $deletedCount = 0;

        $directories = glob($chunkPath . '/*', GLOB_ONLYDIR);
        
        foreach ($directories as $dir) {
            if (filemtime($dir) < $cutoffTime) {
                $this->deleteDirectory($dir);
                $deletedCount++;
                $this->info('Deleted old chunk directory: ' . basename($dir));
            }
        }

        $this->info("Cleaned up {$deletedCount} old chunk directories older than {$hours} hours.");
        return 0;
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
