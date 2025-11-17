import React from 'react';
import { ImageFile } from '../types';
import { ImageIcon, AlertTriangleIcon, CheckCircle2 } from './Icons';

const formatFileSize = (bytes: number): string => {
    if (bytes < 0) return 'Error';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const ImageCard: React.FC<{ imageFile: ImageFile }> = ({ imageFile }) => {
    const { previewUrl, file, status, progress, originalSize, processedSize, errorMessage, estimatedSize } = imageFile;

    const reduction = originalSize && processedSize ? ((originalSize - processedSize) / originalSize) * 100 : 0;

    const TARGET_SIZE_KB = 100 * 1024;
    const isUnderTarget = estimatedSize !== undefined && estimatedSize >= 0 && estimatedSize <= TARGET_SIZE_KB;
    const isOverTarget = estimatedSize !== undefined && estimatedSize > TARGET_SIZE_KB;

    const getBorderColor = () => {
        switch (status) {
            case 'success': return 'border-emerald-500';
            case 'error': return 'border-red-500';
            case 'processing': return 'border-indigo-500';
            default: return 'border-slate-700';
        }
    };
    
    return (
        <div className={`bg-slate-900 rounded-lg overflow-hidden shadow-sm border ${getBorderColor()} transition-all flex flex-col`}>
            <div className="relative">
                <img className="w-full h-24 object-cover" src={previewUrl} alt={file.name} />
                {status === 'processing' && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                    </div>
                )}
            </div>
            <div className="p-2 text-xs flex-1 flex flex-col justify-between">
                <div>
                    <p className="font-semibold text-slate-100 truncate" title={file.name}>{file.name}</p>
                    <p className="text-slate-400 mb-1">Original: {formatFileSize(originalSize)}</p>
                </div>

                <div className="mt-1">
                    {status === 'idle' && (
                         <div className={`p-1 rounded-md font-medium text-[11px] flex items-center justify-center gap-1 ${
                            isUnderTarget ? 'bg-emerald-100 text-emerald-800' : 
                            isOverTarget ? 'bg-amber-100 text-amber-800' : 
                            'bg-slate-700 text-slate-300'
                        }`}>
                            {estimatedSize === undefined && <span className="animate-pulse">Estimating...</span>}
                            {estimatedSize === -1 && <span className="text-red-500">Estimation failed</span>}
                            {estimatedSize !== undefined && estimatedSize >= 0 && (
                                <>
                                    {isUnderTarget && <CheckCircle2 className="w-3 h-3 flex-shrink-0" />}
                                    {isOverTarget && <AlertTriangleIcon className="w-3 h-3 flex-shrink-0" />}
                                    <span>Est: {formatFileSize(estimatedSize)}</span>
                                </>
                            )}
                        </div>
                    )}

                    {status === 'processing' && (
                        <div className="w-full bg-slate-700 rounded-full h-1 my-1">
                            <div className="bg-indigo-600 h-1 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                        </div>
                    )}

                    {status === 'success' && processedSize !== undefined && (
                        <div className="bg-emerald-100 text-emerald-800 p-1 rounded-md font-medium text-[11px] flex items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                            <span>{formatFileSize(processedSize)} ({reduction.toFixed(1)}%&darr;)</span>
                        </div>
                    )}
                    
                    {status === 'error' && (
                        <div className="bg-red-100 text-red-800 p-1 rounded-md font-medium text-[11px] flex items-center gap-1">
                            <AlertTriangleIcon className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate" title={errorMessage ?? 'Error'}>Failed: {errorMessage}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const PreviewSection: React.FC<{ imageFiles: ImageFile[] }> = ({ imageFiles }) => {
    return (
        <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 flex flex-col max-h-[700px] lg:min-h-0">
            <div className="p-6">
                <h2 className="text-xl font-semibold text-white">Your Images</h2>
                <p className="text-sm text-slate-400">Processing status and results</p>
            </div>
            <div className="flex-1 p-6 pt-0 overflow-auto">
                {imageFiles.length === 0 ? (
                    <div className="h-full flex flex-col justify-center items-center text-center text-slate-500">
                        <ImageIcon className="w-16 h-16 text-slate-600 mb-4" />
                        <p className="font-semibold text-lg">Your image queue is empty</p>
                        <p className="text-sm">Upload some images to get started!</p>
                    </div>
                ) : (
                    <div className="h-full overflow-y-auto pr-2">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {imageFiles.map(imageFile => (
                                <ImageCard key={imageFile.id} imageFile={imageFile} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PreviewSection;