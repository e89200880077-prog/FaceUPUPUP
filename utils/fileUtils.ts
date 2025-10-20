
import type { ImageFile } from '../types';

/**
 * Converts a File object to a base64 string and extracts its MIME type.
 * @param file The File object to convert.
 * @returns A promise that resolves to an ImageFile object.
 */
export const fileToImageFile = (file: File): Promise<ImageFile> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const parts = result.split(';base64,');
      if (parts.length !== 2) {
        return reject(new Error("Invalid data URL format"));
      }
      const mimeType = parts[0].split(':')[1];
      const data = parts[1];
      resolve({ data, mimeType });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};
