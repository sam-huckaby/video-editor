import { router } from '@inertiajs/react';
import { Upload, X } from 'lucide-react';
import { useCallback, useState } from 'react';

const CHUNK_SIZE = 1024 * 1024; // 1MB chunks

export function VideoUploader() {
    const [isDragOver, setIsDragOver] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadStatus, setUploadStatus] = useState<string>('');

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        const files = Array.from(e.dataTransfer.files);
        const videoFile = files.find((file) => file.type.startsWith('video/'));

        if (videoFile) {
            setSelectedFile(videoFile);
        }
    }, []);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
        }
    }, []);

    const uploadFileInChunks = useCallback(async (file: File) => {
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
        const uploadId = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        setUploadStatus('Preparing upload...');

        try {
            for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
                const start = chunkIndex * CHUNK_SIZE;
                const end = Math.min(start + CHUNK_SIZE, file.size);
                const chunk = file.slice(start, end);

                const formData = new FormData();
                formData.append('file', chunk, file.name);
                formData.append('dzuuid', uploadId);
                formData.append('dzchunkindex', chunkIndex.toString());
                formData.append('dztotalchunkcount', totalChunks.toString());
                formData.append('dzchunksize', CHUNK_SIZE.toString());
                formData.append('dztotalfilesize', file.size.toString());
                formData.append('original_name', file.name);

                setUploadStatus(`Uploading chunk ${chunkIndex + 1} of ${totalChunks}...`);

                const response = await fetch('/api/upload-chunk', {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    },
                });

                if (!response.ok) {
                    throw new Error(`Upload failed: ${response.statusText}`);
                }

                const result = await response.json();

                if (!result.status) {
                    throw new Error(result.message || 'Upload failed');
                }

                // Update progress
                const progress = ((chunkIndex + 1) / totalChunks) * 100;
                setUploadProgress(progress);

                // If upload is complete
                if (result.transcription_id) {
                    setUploadStatus('Upload complete! Processing transcription...');
                    // Refresh the page to show the new transcription
                    setTimeout(() => {
                        router.reload();
                    }, 1000);
                    return;
                }
            }
        } catch (error) {
            console.error('Upload error:', error);
            setUploadStatus(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            throw error;
        }
    }, []);

    const handleUpload = useCallback(async () => {
        if (!selectedFile) return;

        setIsUploading(true);
        setUploadProgress(0);
        setUploadStatus('Starting upload...');

        try {
            await uploadFileInChunks(selectedFile);
            setSelectedFile(null);
        } catch (error) {
            console.error('Upload failed:', error);
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
            setUploadStatus('');
        }
    }, [selectedFile, uploadFileInChunks]);

    const handleRemoveFile = useCallback(() => {
        setSelectedFile(null);
        setUploadProgress(0);
        setUploadStatus('');
    }, []);

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="w-full">
            {!selectedFile ? (
                <div
                    className={`relative rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
                        isDragOver
                            ? 'border-blue-400 bg-blue-50 dark:bg-blue-950'
                            : 'border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-gray-100">Upload a video file</h3>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Drag and drop your video here, or click to browse</p>
                    <p className="mt-1 text-xs text-gray-400">Supports MP4, MOV, AVI, WMV (no size limit with chunked upload)</p>
                    <input
                        type="file"
                        accept="video/*"
                        onChange={handleFileSelect}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                </div>
            ) : (
                <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900">
                                <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-gray-100">{selectedFile.name}</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{formatFileSize(selectedFile.size)}</p>
                            </div>
                        </div>
                        {!isUploading && (
                            <button
                                onClick={handleRemoveFile}
                                className="rounded-full p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        )}
                    </div>

                    {isUploading && (
                        <div className="mt-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">{uploadStatus}</span>
                                <span className="text-gray-600 dark:text-gray-400">{Math.round(uploadProgress)}%</span>
                            </div>
                            <div className="mt-2 h-2 rounded-full bg-gray-200 dark:bg-gray-700">
                                <div className="h-2 rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                            </div>
                        </div>
                    )}

                    {!isUploading && (
                        <div className="mt-4 flex justify-end space-x-3">
                            <button
                                onClick={handleRemoveFile}
                                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpload}
                                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-500"
                            >
                                Upload & Transcribe
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
