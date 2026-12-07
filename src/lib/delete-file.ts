import { unlink } from "fs/promises";
import path from "path";
import { toObjectKey } from "@/lib/file-url";
import { filesClient, hasFileStorage } from "@/lib/files";

export async function deleteFile(url: string | null | undefined) {
  if (!url) return;

  // Local development uploads are written to public/uploads.
  if (url.startsWith("/uploads/")) {
    try {
      await unlink(path.join(process.cwd(), "public", url));
    } catch {
      // file may not exist, ignore
    }
    return;
  }

  if (!hasFileStorage()) return;

  // Legacy values (Vercel Blob URLs) resolve to null and are left alone.
  const key = toObjectKey(url);
  if (!key) return;

  try {
    await filesClient().delete(key);
  } catch (e) {
    const code = (e as { code?: string } | null)?.code;
    // A missing object is not an error: deleting is idempotent from the caller's view.
    if (code === "NotFound") return;
    console.error("Delete file error:", e instanceof Error ? e.message : e);
  }
}
