export interface ImageFile {
  id: string;
  file: File;
  previewUrl: string;
  status: 'idle' | 'processing' | 'success' | 'error';
  progress: number;
  originalSize: number;
  processedSize?: number;
  estimatedSize?: number;
  errorMessage?: string | null;
}

export interface CompressionSettings {
  format: 'webp' | 'jpeg' | 'png';
  quality: number; // 0-100
}

export interface CompressedImage {
    dataURL: string;
    name: string;
    size: number;
}

export interface ProcessedImage {
    id: string;
    dataURL: string;
    name: string;
    size: number;
}