# Video Transcription Feature Setup

## Prerequisites

1. **OpenAI API Key**: Already configured in your `.env` file
2. **FFmpeg**: Required for audio extraction from video files

### Installing FFmpeg

**macOS (using Homebrew):**

```bash
brew install ffmpeg
```

**Ubuntu/Debian:**

```bash
sudo apt update
sudo apt install ffmpeg
```

**Windows:**
Download from https://ffmpeg.org/download.html and add to PATH

## Features

- **Chunked Video Upload**: Drag & drop or click to upload video files of any size (MP4, MOV, AVI, WMV)
- **No Size Limits**: Uses 1MB chunks to bypass PHP upload limits
- **Automatic Transcription**: Uses OpenAI Whisper API for high-quality transcription
- **Word-level Timestamps**: Click any word to jump to that point in the video
- **Split View**: Video player on the right, transcription on the left
- **Download**: Export transcription as text file
- **Queue Processing**: Transcriptions are processed asynchronously
- **Progress Tracking**: Real-time upload progress with chunk-by-chunk feedback

## Usage

1. Navigate to the "Transcribe" tab in the sidebar
2. Upload a video file (no size limit - uses chunked upload)
3. Watch real-time upload progress as chunks are processed
4. Wait for transcription processing to complete
5. Click "View" to see the transcription with video player
6. Click any word in the transcription to jump to that timestamp
7. Download the transcription as a text file if needed

## Technical Details

- **Chunked Upload**: Files are split into 1MB chunks and uploaded sequentially
- **No PHP Limits**: Bypasses `upload_max_filesize` and `post_max_size` restrictions
- **Transcriptions**: Stored in database with word-level timing data
- **Video Storage**: Files stored in `storage/app/public/videos/`
- **Audio Extraction**: Temporary audio extraction using FFmpeg for OpenAI processing
- **Queue Processing**: Transcription processing handled asynchronously
- **Chunk Cleanup**: Automatic cleanup of temporary chunk files

## Troubleshooting

- **FFmpeg not found**: Install FFmpeg and ensure it's in your system PATH
- **Upload fails**: Check network connection and server logs for chunk upload errors
- **Queue not processing**: Make sure queue workers are running (`php artisan queue:work`)
- **Old chunks**: Run `php artisan chunks:cleanup` to clean up old temporary files

## Maintenance

**Clean up old chunks periodically:**

```bash
# Clean chunks older than 24 hours (default)
php artisan chunks:cleanup

# Clean chunks older than 6 hours
php artisan chunks:cleanup --hours=6
```

**Add to cron for automatic cleanup:**

```bash
# Add to crontab to run daily
0 2 * * * cd /path/to/project && php artisan chunks:cleanup
```
