import { mkdirSync } from 'fs';

/**
 * Writable upload directory.
 * On Vercel/Lambda (read-only filesystem), /tmp is the only writable location.
 * Note: /tmp is ephemeral on serverless – use S3 driver for persistent storage.
 */
export const UPLOAD_DIR =
  process.env.VERCEL === '1' ? '/tmp/files' : './files';

/** Ensure the upload directory exists (no-op if already present or read-only). */
export function ensureUploadDir(): void {
  try {
    mkdirSync(UPLOAD_DIR, { recursive: true });
  } catch {
    // already exists or read-only (serverless); continue
  }
}
