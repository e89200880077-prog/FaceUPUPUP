import React, { useState, useRef, useCallback } from 'react';
import { UploadIcon } from './icons';
import { fileToImageFile } from '../utils/fileUtils';
import type { ImageFile } from '../types';

interface ImageUploaderProps {
  title: string;
  onImageUpload: (image: ImageFile) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ title, onImageUpload }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      try {
        const imageFile = await fileToImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        onImageUpload(imageFile);
      } catch (error) {
        console.error("Error processing file:", error);
        // Optionally, show an error message to the user
      }
    }
  }, [onImageUpload]);

  const onDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  const onAreaClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onClick={onAreaClick}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      className={`relative group flex flex-col items-center justify-center bg-slate-800/50 rounded-2xl border-2 border-dashed p-4 aspect-[4/3] cursor-pointer transition-all duration-300 ${isDragging ? 'border-cyan-400 bg-slate-800' : 'border-slate-700 hover:border-cyan-500'}`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleFileChange(e.target.files)}
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
      />
      {imagePreview ? (
        <>
          <img src={imagePreview} alt={title} className="w-full h-full object-contain rounded-lg" />
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg">
              <p className="text-white font-semibold">Click or drop to change</p>
          </div>
        </>
      ) : (
        <div className="text-center text-slate-400">
          <UploadIcon className="w-12 h-12 mx-auto mb-2 text-slate-500 group-hover:text-cyan-500 transition-colors" />
          <h3 className="text-lg font-semibold text-slate-300">{title}</h3>
          <p className="text-sm">Click or drag & drop</p>
        </div>
      )}
    </div>
  );
};