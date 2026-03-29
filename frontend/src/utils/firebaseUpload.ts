import { compressImage } from './imageCompression';

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export interface UploadProgress {
  file: string;
  progress: number; // 0–100
  url?: string;
  error?: string;
}

/**
 * Compress then upload a single image file to Cloudinary.
 * Returns the public download URL.
 */
export async function uploadImage(
  file: File,
  folder = 'services',
  onProgress?: (p: number) => void
): Promise<string> {
  onProgress?.(5);

  // Step 1: Compress
  let compressed: File;
  try {
    compressed = await compressImage(file, { maxWidthOrHeight: 1920, quality: 0.82 });
  } catch {
    compressed = file;
  }

  onProgress?.(30);

  // Step 2: Upload to Cloudinary
  const formData = new FormData();
  formData.append('file', compressed);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  onProgress?.(80);

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Cloudinary upload failed');
  }

  const data = await response.json();
  onProgress?.(100);

  return data.secure_url as string;
}

/**
 * Upload multiple images sequentially, calling onProgress per file.
 */
export async function uploadImages(
  files: File[],
  folder = 'services',
  onProgress?: (index: number, progress: number) => void
): Promise<string[]> {
  const urls: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const url = await uploadImage(files[i], folder, (p) => onProgress?.(i, p));
    urls.push(url);
  }
  return urls;
}
