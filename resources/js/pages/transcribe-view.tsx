import { TranscriptionViewer } from '@/components/transcription-viewer';
import { VideoPlayer, type VideoPlayerRef } from '@/components/video-player';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Download, FileVideo } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';

interface TranscriptionWord {
    word: string;
    start: number;
    end: number;
}

interface TranscriptionData {
    text: string;
    words: TranscriptionWord[];
}

interface Transcription {
    id: number;
    original_filename: string;
    transcription_data: TranscriptionData;
    status: string;
    created_at: string;
}

interface TranscribeViewProps {
    transcription: Transcription;
    videoUrl: string;
}

export default function TranscribeView({ transcription, videoUrl }: TranscribeViewProps) {
    const videoPlayerRef = useRef<VideoPlayerRef>(null);
    const [currentTime, setCurrentTime] = useState(0);

    const handleTimeUpdate = useCallback((time: number) => {
        setCurrentTime(time);
    }, []);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Transcribe',
            href: '/transcribe',
        },
        {
            title: transcription.original_filename,
            href: `/transcribe/${transcription.id}`,
        },
    ];

    const handleDownloadTranscription = () => {
        const element = document.createElement('a');
        const file = new Blob([transcription.transcription_data.text], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `${transcription.original_filename}_transcription.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Transcription - ${transcription.original_filename}`} />
            <div className="flex h-[calc(100vh-2rem)] flex-col gap-6 rounded-xl p-6">
                <div className="flex flex-shrink-0 items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link
                            href="/transcribe"
                            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Transcriptions
                        </Link>
                        <div className="flex items-center space-x-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900">
                                <FileVideo className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{transcription.original_filename}</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Transcribed on {new Date(transcription.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleDownloadTranscription}
                        className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-500"
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Download Transcription
                    </button>
                </div>

                <div className="flex min-h-0 flex-1 gap-6">
                    {/* Video Player - Left Side */}
                    <div className="flex min-h-0 w-1/2 flex-col">
                        <h2 className="mb-4 flex-shrink-0 text-lg font-medium text-gray-900 dark:text-gray-100">Video</h2>
                        <div className="min-h-0 flex-1">
                            <VideoPlayer ref={videoPlayerRef} src={videoUrl} className="h-full w-full" onTimeUpdate={handleTimeUpdate} />
                        </div>
                    </div>

                    {/* Transcription - Right Side */}
                    <div className="flex min-h-0 w-1/2 flex-col">
                        <TranscriptionViewer
                            transcriptionData={transcription.transcription_data}
                            videoPlayerRef={videoPlayerRef}
                            className="min-h-0 flex-1"
                            currentTime={currentTime}
                        />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
