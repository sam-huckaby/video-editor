import { type VideoPlayerRef } from '@/components/video-player';
import { useCallback, useState } from 'react';

interface TranscriptionWord {
    word: string;
    start: number;
    end: number;
}

interface TranscriptionData {
    text: string;
    words: TranscriptionWord[];
}

interface TranscriptionViewerProps {
    transcriptionData: TranscriptionData;
    videoPlayerRef: React.RefObject<VideoPlayerRef | null>;
    className?: string;
    currentTime: number;
}

export function TranscriptionViewer({ transcriptionData, videoPlayerRef, className = '', currentTime }: TranscriptionViewerProps) {
    const [highlightedWordIndex, setHighlightedWordIndex] = useState<number | null>(null);

    const handleWordClick = useCallback(
        (word: TranscriptionWord, index: number) => {
            if (videoPlayerRef.current) {
                videoPlayerRef.current.seekTo(word.start);
                setHighlightedWordIndex(index);

                // Clear highlight after a short delay
                setTimeout(() => {
                    setHighlightedWordIndex(null);
                }, 1000);
            }
        },
        [videoPlayerRef],
    );

    const isWordActive = useCallback(
        (word: TranscriptionWord) => {
            return currentTime >= word.start && currentTime <= word.end;
        },
        [currentTime],
    );

    return (
        <div className={`overflow-y-auto ${className}`}>
            <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Transcription</h3>
                <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                    <div className="space-y-2 text-base leading-relaxed">
                        {transcriptionData.words.map((word, index) => (
                            <button
                                key={index}
                                onClick={() => handleWordClick(word, index)}
                                className={`mr-1 rounded px-1 py-0.5 transition-colors hover:bg-blue-100 dark:hover:bg-blue-900 ${
                                    isWordActive(word)
                                        ? 'bg-blue-200 text-blue-900 dark:bg-blue-800 dark:text-blue-100'
                                        : highlightedWordIndex === index
                                          ? 'bg-yellow-200 text-yellow-900 dark:bg-yellow-800 dark:text-yellow-100'
                                          : 'text-gray-900 dark:text-gray-100'
                                }`}
                                title={`${word.start.toFixed(1)}s - ${word.end.toFixed(1)}s`}
                            >
                                {word.word}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="text-sm text-gray-500 dark:text-gray-400">
                    <p>Click on any word to jump to that point in the video.</p>
                    <p>Words are highlighted in blue when currently being spoken.</p>
                </div>
            </div>
        </div>
    );
}
