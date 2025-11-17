import React, { useCallback, useState, useRef } from 'react';
import { UploadCloudIcon, FileIcon } from './Icons';

interface UploadSectionProps {
  onFilesSelected: (files: File[]) => void;
}

const UploadSection: React.FC<UploadSectionProps> = ({ onFilesSelected }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((file: File) => file.type.startsWith('image/'));
    if (files.length > 0) {
      onFilesSelected(files);
    }
  }, [onFilesSelected]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onFilesSelected(Array.from(e.target.files));
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const dragOverClass = isDragOver ? 'border-indigo-500 bg-indigo-900/20 scale-105' : 'border-slate-600 bg-slate-900';

  return (
    <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 flex flex-col h-full min-h-[300px] lg:min-h-0">
      <div className="p-6">
        <h2 className="text-xl font-semibold text-white">Upload Images</h2>
        <p className="text-sm text-slate-400">Select images (JPG, PNG, WebP, GIF)</p>
      </div>
      <div className="flex-1 p-6 pt-0">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`h-full border-2 border-dashed rounded-lg p-6 text-center transition-all duration-300 cursor-pointer flex flex-col justify-center items-center ${dragOverClass}`}
          onClick={openFileDialog}
        >
          <UploadCloudIcon className="w-12 h-12 text-slate-500 mb-3" />
          <h3 className="text-lg font-semibold text-slate-200">Drop images or click to browse</h3>
          <p className="text-xs text-slate-400 mb-4">Max 50 images &bull; 50MB each</p>
          <button type="button" className="bg-gradient-to-br from-indigo-600 to-indigo-700 text-white font-semibold py-2 px-5 rounded-lg shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 inline-flex items-center gap-2">
            <FileIcon className="w-4 h-4" />
            Choose Images
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            multiple
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>
      </div>
    </div>
  );
};

export default UploadSection;