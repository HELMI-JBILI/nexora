import { supabaseAdmin } from "../config/supabase";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import { generateSecureFilename } from "../utils/fileValidation";

/**
 * Uploads a file buffer to a private Supabase Storage bucket under
 * `applications/<applicationId>/<secureFilename>` and returns the storage path.
 * The bucket itself must be created as PRIVATE in the Supabase dashboard —
 * files are never publicly reachable; access is only via short-lived signed URLs.
 */
export async function uploadPrivateFile(params: {
  bucket: string;
  applicationId: string;
  originalName: string;
  buffer: Buffer;
  contentType: string;
}): Promise<string> {
  const { bucket, applicationId, originalName, buffer, contentType } = params;
  const secureName = generateSecureFilename(originalName);
  const objectPath = `applications/${applicationId}/${secureName}`;

  const { error } = await supabaseAdmin.storage.from(bucket).upload(objectPath, buffer, {
    contentType,
    upsert: false,
  });

  if (error) {
    throw new AppError(500, `Failed to upload file: ${error.message}`);
  }

  return objectPath;
}

/** Removes one or more objects from a private bucket. Used to clean up
 * partially-uploaded files if a submission fails partway through, so we
 * never leave orphaned storage objects behind. */
export async function removePrivateFiles(bucket: string, objectPaths: string[]): Promise<void> {
  if (objectPaths.length === 0) return;
  const { error } = await supabaseAdmin.storage.from(bucket).remove(objectPaths);
  if (error) {
    // Don't throw — this runs during error-path cleanup. Log so it can be
    // manually cleaned up if it ever fails, but don't mask the original error.
    console.error(`Failed to clean up orphaned files in ${bucket}:`, error.message, objectPaths);
  }
}

/** Generates a time-limited signed URL so an admin can view/download a private file. */
export async function getSignedUrl(bucket: string, objectPath: string, expiresInSeconds = 300): Promise<string> {
  const { data, error } = await supabaseAdmin.storage.from(bucket).createSignedUrl(objectPath, expiresInSeconds);

  if (error || !data) {
    throw new AppError(500, `Failed to generate secure file link: ${error?.message ?? "unknown error"}`);
  }

  return data.signedUrl;
}

export const CV_BUCKET = env.CV_BUCKET;
export const CERTIFICATES_BUCKET = env.CERTIFICATES_BUCKET;
