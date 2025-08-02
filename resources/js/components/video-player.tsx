import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

interface VideoPlayerProps {
    src: string;
    className?: string;
    onTimeUpdate?: (time: number) => void;
}

export interface VideoPlayerRef {
    seekTo: (time: number) => void;
    getCurrentTime: () => number;
    play: () => void;
    pause: () => void;
}

export const VideoPlayer = forwardRef<VideoPlayerRef, VideoPlayerProps>(({ src, className = '', onTimeUpdate }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isBuffering, setIsBuffering] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [showCustomControls, setShowCustomControls] = useState(false);

    useImperativeHandle(ref, () => ({
        seekTo: (time: number) => {
            if (videoRef.current) {
                const video = videoRef.current;
                console.log('Attempting to seek to:', time, {
                    duration: video.duration,
                    currentTime: video.currentTime,
                    seekable: video.seekable.length > 0 ? `0-${video.seekable.end(0)}` : 'none',
                    readyState: video.readyState,
                });

                setIsBuffering(true);
                try {
                    // Ensure time is within valid range
                    const clampedTime = Math.max(0, Math.min(time, video.duration || time));
                    video.currentTime = clampedTime;
                    console.log('Seek initiated to:', clampedTime);
                } catch (error) {
                    console.warn('Failed to seek to time:', time, error);
                    setIsBuffering(false);
                }
            }
        },
        getCurrentTime: () => {
            return videoRef.current?.currentTime || 0;
        },
        play: () => {
            videoRef.current?.play();
        },
        pause: () => {
            videoRef.current?.pause();
        },
    }));

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const handleTimeUpdate = () => {
            setCurrentTime(video.currentTime);
            if (onTimeUpdate) {
                onTimeUpdate(video.currentTime);
            }
        };

        const handleSeeking = () => {
            setIsBuffering(true);
        };

        const handleSeeked = () => {
            setIsBuffering(false);
        };

        const handleWaiting = () => {
            setIsBuffering(true);
        };

        const handleCanPlay = () => {
            setIsBuffering(false);
        };

        const handleLoadedMetadata = () => {
            setDuration(video.duration);
            console.log('Video metadata loaded:', {
                duration: video.duration,
                videoWidth: video.videoWidth,
                videoHeight: video.videoHeight,
                seekable: video.seekable.length > 0 ? `0-${video.seekable.end(0)}` : 'none',
                buffered: video.buffered.length > 0 ? `0-${video.buffered.end(0)}` : 'none',
            });

            // Check if native seeking works after a short delay
            setTimeout(() => {
                if (video.seekable.length === 0 || video.duration === 0) {
                    console.warn('Native video seeking may not work properly, enabling custom controls');
                    setShowCustomControls(true);
                }
            }, 1000);
        };

        const handleLoadedData = () => {
            console.log('Video data loaded - seeking should now work');

            // Test if server supports range requests
            fetch(src, {
                method: 'HEAD',
                headers: { Range: 'bytes=0-1' },
            })
                .then((response) => {
                    console.log('Server range request support:', {
                        status: response.status,
                        acceptRanges: response.headers.get('Accept-Ranges'),
                        contentRange: response.headers.get('Content-Range'),
                        supportsRanges: response.status === 206 || response.headers.get('Accept-Ranges') === 'bytes',
                    });
                })
                .catch((err) => {
                    console.warn('Could not test range request support:', err);
                });
        };

        const handleError = (e: Event) => {
            console.error('Video error:', e);
        };

        video.addEventListener('timeupdate', handleTimeUpdate);
        video.addEventListener('seeking', handleSeeking);
        video.addEventListener('seeked', handleSeeked);
        video.addEventListener('waiting', handleWaiting);
        video.addEventListener('canplay', handleCanPlay);
        video.addEventListener('loadedmetadata', handleLoadedMetadata);
        video.addEventListener('loadeddata', handleLoadedData);
        video.addEventListener('error', handleError);

        return () => {
            video.removeEventListener('timeupdate', handleTimeUpdate);
            video.removeEventListener('seeking', handleSeeking);
            video.removeEventListener('seeked', handleSeeked);
            video.removeEventListener('waiting', handleWaiting);
            video.removeEventListener('canplay', handleCanPlay);
            video.removeEventListener('loadedmetadata', handleLoadedMetadata);
            video.removeEventListener('loadeddata', handleLoadedData);
            video.removeEventListener('error', handleError);
        };
    }, [onTimeUpdate, src]);

    const handleCustomSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!videoRef.current || duration === 0) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = clickX / rect.width;
        const seekTime = percentage * duration;

        console.log('Custom seek to:', seekTime);
        videoRef.current.currentTime = seekTime;
    };

    return (
        <div className={`relative ${className}`}>
            <video
                ref={videoRef}
                src={src}
                controls={!showCustomControls}
                className="h-full w-full rounded-lg"
                preload="auto"
                crossOrigin="anonymous"
                playsInline
                muted={false}
            >
                Your browser does not support the video tag.
            </video>

            {showCustomControls && duration > 0 && (
                <div className="bg-opacity-75 absolute right-4 bottom-4 left-4 rounded-lg bg-black p-3">
                    <div className="flex items-center space-x-3 text-sm text-white">
                        <span>
                            {Math.floor(currentTime / 60)}:
                            {Math.floor(currentTime % 60)
                                .toString()
                                .padStart(2, '0')}
                        </span>
                        <div className="relative h-2 flex-1 cursor-pointer rounded-full bg-gray-600" onClick={handleCustomSeek}>
                            <div className="h-full rounded-full bg-blue-500" style={{ width: `${(currentTime / duration) * 100}%` }} />
                        </div>
                        <span>
                            {Math.floor(duration / 60)}:
                            {Math.floor(duration % 60)
                                .toString()
                                .padStart(2, '0')}
                        </span>
                    </div>
                    <div className="mt-1 text-center text-xs text-gray-300">Native video controls disabled - using custom seek bar</div>
                </div>
            )}

            {isBuffering && (
                <div className="bg-opacity-50 absolute inset-0 flex items-center justify-center rounded-lg bg-black">
                    <div className="flex items-center space-x-2 text-white">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                        <span className="text-sm">Seeking...</span>
                    </div>
                </div>
            )}
        </div>
    );
});
