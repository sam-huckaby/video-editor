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

    useImperativeHandle(ref, () => ({
        seekTo: (time: number) => {
            if (videoRef.current) {
                setIsBuffering(true);
                try {
                    videoRef.current.currentTime = time;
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

        video.addEventListener('timeupdate', handleTimeUpdate);
        video.addEventListener('seeking', handleSeeking);
        video.addEventListener('seeked', handleSeeked);
        video.addEventListener('waiting', handleWaiting);
        video.addEventListener('canplay', handleCanPlay);

        return () => {
            video.removeEventListener('timeupdate', handleTimeUpdate);
            video.removeEventListener('seeking', handleSeeking);
            video.removeEventListener('seeked', handleSeeked);
            video.removeEventListener('waiting', handleWaiting);
            video.removeEventListener('canplay', handleCanPlay);
        };
    }, [onTimeUpdate]);

    return (
        <div className={`relative ${className}`}>
            <video ref={videoRef} src={src} controls className="h-full w-full rounded-lg" preload="auto">
                Your browser does not support the video tag.
            </video>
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
