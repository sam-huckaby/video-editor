import { VideoUploader } from '@/components/video-uploader';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { AlertCircle, Clock, FileVideo, Trash2 } from 'lucide-react';

interface Transcription {
    id: number;
    original_filename: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    error_message?: string;
    created_at: string;
}

interface TranscribeProps {
    transcriptions: Transcription[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Transcribe',
        href: '/transcribe',
    },
];

const statusColors = {
    pending: 'text-yellow-600 bg-yellow-50',
    processing: 'text-blue-600 bg-blue-50',
    completed: 'text-green-600 bg-green-50',
    failed: 'text-red-600 bg-red-50',
};

const statusLabels = {
    pending: 'Pending',
    processing: 'Processing',
    completed: 'Completed',
    failed: 'Failed',
};

export default function Transcribe({ transcriptions }: TranscribeProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transcribe" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Video Transcription</h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Upload videos to generate transcriptions with word-level timestamps
                        </p>
                    </div>
                </div>

                <VideoUploader />

                {transcriptions.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">Your Transcriptions</h2>
                        <div className="grid gap-4">
                            {transcriptions.map((transcription) => (
                                <div
                                    key={transcription.id}
                                    className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                                            <FileVideo className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">{transcription.original_filename}</h3>
                                            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                                                <Clock className="h-4 w-4" />
                                                <span>{new Date(transcription.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                statusColors[transcription.status]
                                            }`}
                                        >
                                            {statusLabels[transcription.status]}
                                        </span>
                                        {transcription.status === 'failed' && transcription.error_message && (
                                            <button
                                                type="button"
                                                className="inline-flex items-center rounded-md bg-red-100 p-2 text-red-600 hover:bg-red-200 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
                                                title={transcription.error_message}
                                                onClick={() => {
                                                    alert(`Error Details:\n\n${transcription.error_message}`);
                                                }}
                                            >
                                                <AlertCircle className="h-4 w-4" />
                                            </button>
                                        )}
                                        {transcription.status === 'completed' && (
                                            <Link
                                                href={`/transcribe/${transcription.id}`}
                                                className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                                            >
                                                View
                                            </Link>
                                        )}
                                        <button
                                            type="button"
                                            className="inline-flex items-center rounded-md bg-red-600 p-2 text-white shadow-sm hover:bg-red-500"
                                            onClick={() => {
                                                if (confirm('Are you sure you want to delete this transcription?')) {
                                                    router.delete(`/transcribe/${transcription.id}`);
                                                }
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {transcriptions.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 py-12 dark:border-gray-600">
                        <FileVideo className="h-12 w-12 text-gray-400" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-gray-100">No transcriptions yet</h3>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Upload your first video to get started with transcription.</p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
