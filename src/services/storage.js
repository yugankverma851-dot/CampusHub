import { supabase } from "../lib/supabase";

export const STORAGE_BUCKET = "campushub-media";
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB limit
export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
export const ALLOWED_FOLDERS = ["events", "lost-found", "issues"];

/**
 * Validates file instance, size, and MIME type.
 */
export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: "Please select an image file to upload." };
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Unsupported file format. Please upload a JPEG, PNG, WebP, or GIF image.",
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size exceeds the 5MB limit (selected: ${sizeInMb}MB). Please choose a smaller image.`,
    };
  }

  return { valid: true, error: null };
}

/**
 * Generates a unique, URL-safe filename.
 */
function getExtension(file) {
  if (file.name && file.name.includes(".")) {
    const ext = file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g, "");
    if (ext) return ext;
  }
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  if (file.type === "image/gif") return "gif";
  return "jpg";
}

export function generateUniqueFilename(file) {
  const ext = getExtension(file);
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 9);
  return `${timestamp}-${randomStr}.${ext}`;
}

/**
 * Uploads an image file to the designated folder under the authenticated user's ID.
 * Strict storage path: {folder}/{userId}/{uniqueFilename}
 */
export async function uploadMedia(file, folder, userId, { isDemo = false } = {}) {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  if (!ALLOWED_FOLDERS.includes(folder)) {
    throw new Error(`Invalid storage folder: ${folder}. Must be one of ${ALLOWED_FOLDERS.join(", ")}.`);
  }

  // Demo mode fallback: generate local object URL without network calls
  if (isDemo || !supabase || !userId) {
    const localUrl = URL.createObjectURL(file);
    return {
      url: localUrl,
      path: `${folder}/demo/${file.name}`,
      filename: file.name,
      isLocal: true,
    };
  }

  const uniqueFilename = generateUniqueFilename(file);
  const storagePath = `${folder}/${userId}/${uniqueFilename}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(error.message || "Failed to upload image. Please verify your connection and try again.");
  }

  const { data: publicData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  return {
    url: publicData.publicUrl,
    path: storagePath,
    filename: uniqueFilename,
    isLocal: false,
  };
}

export const storageService = {
  validateImageFile,
  generateUniqueFilename,
  uploadMedia,
};
