import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { compressImage } from './imageCompression';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let app: FirebaseApp;

function getFirebaseApp(): FirebaseApp {
  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return app;
}

export interface UploadProgress {
  file: string;
  progress: number; // 0–100
  url?: string;
  error?: string;
}

/**
 * Compress then upload a single image file to Firebase Storage.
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
    // Fallback: use original if compression fails
    compressed = file;
  }

  onProgress?.(30);

  // Step 2: Upload to Firebase
  const fbApp = getFirebaseApp();
  const storage = getStorage(fbApp);
  const timestamp = Date.now();
  const safeName = compressed.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `${folder}/${timestamp}_${safeName}`);

  await uploadBytes(storageRef, compressed);
  onProgress?.(80);

  const url = await getDownloadURL(storageRef);
  onProgress?.(100);

  return url;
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
