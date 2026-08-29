import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';

/**
 * Uploads a Base64 image string to Firebase Storage and returns the HTTPS download URL.
 * Falls back safely to returning the input string if upload fails or format is invalid.
 * 
 * @param {string} base64Str - Data URI or raw Base64 string
 * @param {string} storagePath - Storage path destination (e.g. 'clinic_photos/photo_123.jpg')
 * @returns {Promise<string>} - Download URL or original string
 */
export async function uploadBase64Image(base64Str, storagePath) {
  if (!base64Str || typeof base64Str !== 'string') return base64Str;
  if (base64Str.startsWith('http://') || base64Str.startsWith('https://')) {
    return base64Str; // Already a URL
  }

  try {
    const storageRef = ref(storage, storagePath);
    let formattedStr = base64Str;
    if (!formattedStr.startsWith('data:')) {
      formattedStr = `data:image/jpeg;base64,${formattedStr}`;
    }
    
    await uploadString(storageRef, formattedStr, 'data_url');
    const downloadUrl = await getDownloadURL(storageRef);
    return downloadUrl;
  } catch (error) {
    console.warn('Base64 storage upload warning, returning original data:', error);
    return base64Str;
  }
}
