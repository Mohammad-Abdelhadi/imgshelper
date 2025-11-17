import React, { useState, useCallback, useEffect } from 'react';
import { ImageFile, CompressionSettings, ProcessedImage } from './types';
import { compressImage, estimateCompressedSize } from './services/imageProcessor';

import Header from './components/Header';
import UploadSection from './components/UploadSection';
import PreviewSection from './components/PreviewSection';
import ControlsSection from './components/ControlsSection';
import DownloadSection from './components/DownloadSection';
import Footer from './components/Footer';
import ToastContainer, { toast } from './components/ToastContainer';

const MAX_FILES = 50;
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

const App: React.FC = () => {
    const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
    const [processedImages, setProcessedImages] = useState<ProcessedImage[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const [settings, setSettings] = useState<CompressionSettings>({
        format: 'webp',
        quality: 80,
    });

    // Re-estimate sizes when settings change
    useEffect(() => {
        if (imageFiles.length === 0) return;

        const estimate = async () => {
             setImageFiles(prev => prev.map(f => ({ ...f, estimatedSize: undefined })));

            const estimations = await Promise.all(
                imageFiles.map(async (imageFile) => {
                    try {
                        const size = await estimateCompressedSize(imageFile.file, settings);
                        return { id: imageFile.id, size };
                    } catch {
                        return { id: imageFile.id, size: -1 }; // Use -1 to indicate error
                    }
                })
            );
            
            setImageFiles(prev => prev.map(f => {
                const estimation = estimations.find(e => e.id === f.id);
                return estimation ? { ...f, estimatedSize: estimation.size } : f;
            }));
        };

        const handler = setTimeout(estimate, 300);
        return () => clearTimeout(handler);
    }, [settings, imageFiles.length]); // Re-run if new files are added


    const handleFiles = useCallback(async (files: File[]) => {
        let newFiles = files;
        if (newFiles.length > MAX_FILES) {
            toast.warn(`Maximum ${MAX_FILES} images allowed. First ${MAX_FILES} selected.`);
            newFiles = newFiles.slice(0, MAX_FILES);
        }

        const validFiles = newFiles
            .filter(file => {
                if (!file.type.startsWith('image/')) {
                    toast.error(`${file.name} is not a valid image file.`);
                    return false;
                }
                if (file.size > MAX_FILE_SIZE) {
                    toast.error(`${file.name} is too large (max 50MB).`);
                    return false;
                }
                return true;
            });
        
        if (validFiles.length === 0) return;
            
        const newImageFiles: ImageFile[] = validFiles.map((file, index): ImageFile => ({
                id: `${file.name}-${file.lastModified}-${index}`,
                file,
                previewUrl: URL.createObjectURL(file),
                status: 'idle',
                progress: 0,
                originalSize: file.size,
                errorMessage: null,
                estimatedSize: undefined,
            }));

        setImageFiles(prev => [...newImageFiles, ...prev]);
        toast.success(`${validFiles.length} image${validFiles.length > 1 ? 's' : ''} added!`);
        
        // Estimate for newly added files
        const estimations = await Promise.all(
            newImageFiles.map(async (imageFile) => {
                try {
                    const size = await estimateCompressedSize(imageFile.file, settings);
                    return { id: imageFile.id, size };
                } catch {
                    return { id: imageFile.id, size: -1 };
                }
            })
        );
        setImageFiles(prev => prev.map(f => {
            const estimation = estimations.find(e => e.id === f.id);
            return estimation ? { ...f, estimatedSize: estimation.size } : f;
        }));

    }, [settings]);

    const processAllImages = async () => {
        if(isProcessing) return;
        setIsProcessing(true);
        setProcessedImages([]);

    // Process all images every time so users can re-convert already-processed images
    // (e.g. convert to WebP again). Previously we skipped images with status 'success'
    // which made subsequent clicks do nothing.
    const filesToProcess = imageFiles;
        let successCount = 0;
        let failureCount = 0;

        const processingPromises = filesToProcess.map(async (imageFile) => {
            try {
                setImageFiles(prev => prev.map(f => f.id === imageFile.id ? { ...f, status: 'processing', progress: 50 } : f));
                const compressed = await compressImage(imageFile.file, settings);
                
                const newProcessedImage: ProcessedImage = {
                    id: imageFile.id,
                    dataURL: compressed.dataURL,
                    name: compressed.name,
                    size: compressed.size,
                };
                
                setProcessedImages(prev => [...prev, newProcessedImage]);
                setImageFiles(prev => prev.map(f => f.id === imageFile.id ? { ...f, status: 'success', progress: 100, processedSize: compressed.size } : f));
                successCount++;

            } catch (error: any) {
                console.error(`Error processing ${imageFile.file.name}:`, error);
                const errorMessage = error.message || 'Unknown processing error';
                setImageFiles(prev => prev.map(f => f.id === imageFile.id ? { ...f, status: 'error', progress: 100, errorMessage } : f));
                failureCount++;
            }
        });

        await Promise.all(processingPromises);

        if (failureCount > 0) {
            toast.warn(`${failureCount} image${failureCount > 1 ? 's' : ''} failed to process and were removed.`);
            setImageFiles(prev => prev.filter(f => f.status !== 'error'));
        }
        
        if(successCount > 0) {
            toast.success(`${successCount} image${successCount > 1 ? 's' : ''} processed successfully!`);
        } else if (failureCount > 0 && successCount === 0) {
            toast.error('All images failed to process.');
        }

        setIsProcessing(false);
    };

    const clearAll = () => {
        imageFiles.forEach(f => URL.revokeObjectURL(f.previewUrl));
        setImageFiles([]);
        setProcessedImages([]);
    };

    return (
        <div className="min-h-screen bg-white p-2 sm:p-4 md:p-6 flex flex-col items-center">
            <div className="container w-full max-w-7xl bg-[#0d1f5b] text-white rounded-2xl shadow-2xl overflow-hidden flex flex-col min-h-[calc(100vh-2rem)] sm:min-h-[calc(100vh-4rem)]">
                <Header />
                <main className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 gap-6 bg-white">
                    <div className="flex flex-col lg:flex-col gap-6  flex-1 min-h-0">
                        <UploadSection onFilesSelected={handleFiles} />
                        <PreviewSection imageFiles={imageFiles} />
                    </div>
                    {imageFiles.length > 0 && (
                        <ControlsSection
                            settings={settings}
                            setSettings={setSettings}
                            onProcess={processAllImages}
                            isProcessing={isProcessing}
                            clearAll={clearAll}
                        />
                    )}
                </main>
                {processedImages.length > 0 && (
                    <DownloadSection processedImages={processedImages} />
                )}
                <Footer />
            </div>
            <ToastContainer />
        </div>
    );
};

export default App;