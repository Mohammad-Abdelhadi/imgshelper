import React from 'react';
import { ProcessedImage } from '../types';
import { DownloadIcon, CheckCircle2 } from './Icons';

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const downloadDataURL = (dataURL: string, name: string) => {
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

const DownloadCard: React.FC<{ image: ProcessedImage }> = ({ image }) => {
    const [downloaded, setDownloaded] = React.useState(false);

    const handleDownload = () => {
        downloadDataURL(image.dataURL, image.name);
        setDownloaded(true);
        setTimeout(() => setDownloaded(false), 2000);
    };

    return (
        <div className="bg-slate-800 p-3 rounded-lg border border-slate-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <p className="font-semibold text-slate-100 text-sm truncate" title={image.name}>{image.name}</p>
            <p className="text-slate-400 text-xs mb-2">{formatFileSize(image.size)}</p>
            <button
                onClick={handleDownload}
                className={`w-full text-white font-semibold py-1.5 px-3 rounded-md shadow-sm transition-all duration-300 inline-flex items-center justify-center gap-2 text-sm ${
                    downloaded
                        ? 'bg-gradient-to-br from-emerald-500 to-emerald-600'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
            >
                {downloaded ? <CheckCircle2 className="w-4 h-4" /> : <DownloadIcon className="w-4 h-4" />}
                {downloaded ? 'Downloaded' : 'Download'}
            </button>
        </div>
    );
};


const DownloadSection: React.FC<{ processedImages: ProcessedImage[] }> = ({ processedImages }) => {

    const downloadAll = () => {
        processedImages.forEach((image, index) => {
            setTimeout(() => {
                downloadDataURL(image.dataURL, image.name);
            }, index * 200); // Stagger downloads
        });
    };

    return (
        <div className="p-6 md:p-8 bg-slate-900 border-t border-slate-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
                <div>
                    <h2 className="text-xl font-semibold text-white">Download Results</h2>
                    <p className="text-sm text-slate-400">Your compressed images are ready.</p>
                </div>
                <button
                    onClick={downloadAll}
                    className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white font-semibold py-2 px-5 rounded-lg shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 inline-flex items-center gap-2"
                >
                    <DownloadIcon className="w-5 h-5" />
                    Download All ({processedImages.length})
                </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {processedImages.map(image => (
                    <DownloadCard key={image.id} image={image} />
                ))}
            </div>
        </div>
    );
};

export default DownloadSection;