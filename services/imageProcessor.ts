import { CompressionSettings, CompressedImage } from '../types';

export const compressImage = (
    file: File,
    settings: CompressionSettings
): Promise<CompressedImage> => {
    return new Promise((resolve, reject) => {
        if (!file.type.startsWith('image/')) {
            return reject(new Error('Invalid file type - not an image'));
        }

        const image = new Image();
        const reader = new FileReader();

        reader.onload = (e) => {
            if (typeof e.target?.result === 'string') {
                image.src = e.target.result;
            } else {
                reject(new Error("Failed to read file"));
            }
        };

        reader.onerror = () => reject(new Error("File reading failed"));

        image.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                if (!ctx) {
                    return reject(new Error('Could not get canvas context'));
                }

                canvas.width = image.width;
                canvas.height = image.height;

                ctx.drawImage(image, 0, 0, image.width, image.height);

                const dataURL = canvas.toDataURL(
                    `image/${settings.format}`,
                    settings.quality / 100
                );

                if (!dataURL || dataURL === 'data:,') {
                   return reject(new Error('Failed to generate compressed image. The format might not be supported by your browser for this image type.'));
                }
                
                const base64Data = dataURL.split(',')[1];
                if (!base64Data) {
                    return reject(new Error('Invalid compressed image data.'));
                }

                const size = atob(base64Data).length;
                const extension = settings.format === 'jpeg' ? 'jpg' : settings.format;
                const name = file.name.replace(/\.[^/.]+$/, "") + `.${extension}`;

                resolve({ dataURL, name, size });

            } catch (error) {
                console.error("Image processing error:", error);
                reject(error);
            }
        };

        image.onerror = () => {
            reject(new Error('Failed to load image - file may be corrupted or invalid format'));
        };

        reader.readAsDataURL(file);
    });
};

export const estimateCompressedSize = (
    file: File,
    settings: CompressionSettings
): Promise<number> => {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const reader = new FileReader();

        reader.onload = (e) => {
            if (typeof e.target?.result === 'string') {
                image.src = e.target.result;
            } else {
                reject(new Error("Failed to read file for estimation"));
            }
        };
        reader.onerror = () => reject(new Error("File reading failed for estimation"));

        image.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error('Could not get canvas context for estimation'));

                canvas.width = image.width;
                canvas.height = image.height;
                ctx.drawImage(image, 0, 0, image.width, image.height);

                const dataURL = canvas.toDataURL(`image/${settings.format}`, settings.quality / 100);
                
                if (!dataURL || dataURL === 'data:,') {
                   return reject(new Error('Failed to generate data URL for estimation.'));
                }
                
                const base64Data = dataURL.split(',')[1];
                if (!base64Data) {
                    return reject(new Error('Invalid image data for estimation.'));
                }

                resolve(atob(base64Data).length);
            } catch (error) {
                reject(error);
            }
        };
        image.onerror = () => reject(new Error('Failed to load image for estimation'));

        reader.readAsDataURL(file);
    });
};