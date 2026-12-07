/** Neon Object Storage bucket declared in neon.ts. */
export const UPLOADS_BUCKET = "uploads";

/** App route that streams objects out of the private bucket. */
export const FILES_ROUTE = "/api/files";

/**
 * Turns a stored media value into something a browser can load.
 *
 * - `uploads/<file>` (Neon key) -> `/api/files/uploads/<file>`
 * - `/uploads/<file>` (local dev), `/...` and `http(s)://...` (legacy Vercel
 *   Blob URLs) are returned untouched.
 */
export function fileUrl(value: string | null | undefined): string {
  if (!value) return "";
  if (value.startsWith("http") || value.startsWith("/")) return value;
  return `${FILES_ROUTE}/${value.replace(/^\/+/, "")}`;
}

/**
 * Returns the bucket key for a stored value, or null when it does not belong
 * to this bucket (legacy Vercel Blob URLs, unrelated links).
 */
export function toObjectKey(value: string): string | null {
  if (value.startsWith("/uploads/")) return value.slice(1);

  if (!value.startsWith("http")) {
    const key = value.replace(/^\/+/, "");
    return key ? key : null;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  // Objects in the old Vercel Blob store are not in this bucket.
  if (url.hostname.endsWith("blob.vercel-storage.com")) return null;

  const pathname = decodeURIComponent(url.pathname).replace(/^\/+/, "");
  // Neon Object Storage is path-style: /<bucket>/<key>
  const key = pathname.startsWith(`${UPLOADS_BUCKET}/`)
    ? pathname.slice(UPLOADS_BUCKET.length + 1)
    : pathname;
  return key || null;
}
