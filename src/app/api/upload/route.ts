import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { deleteFile } from "@/lib/delete-file";
import { filesClient, hasFileStorage, UPLOADS_BUCKET } from "@/lib/files";

/** Longest edge kept for stored images; larger uploads are downscaled. */
const MAX_IMAGE_EDGE = 1600;

/**
 * Shrinks raster images to WebP so pages load less data. GIFs keep their
 * animation, SVGs stay vector, and non-images (video, PDF) pass through.
 * On any failure the original bytes are uploaded instead of failing the request.
 */
async function optimizeImage(
  buffer: Buffer,
  type: string,
): Promise<{ buffer: Buffer; ext: string; contentType: string } | null> {
  const convertible =
    type.startsWith("image/") &&
    !type.includes("svg") &&
    type !== "image/gif" &&
    type !== "image/webp" &&
    type !== "image/avif";
  if (!convertible) return null;

  try {
    // Imported lazily: `sharp` ships a native binary, and on a host where that
    // binary is missing a static import takes the whole route down before it can
    // answer. Failing here only means the original bytes are stored instead.
    const { default: sharp } = await import("sharp");
    const optimized = await sharp(buffer)
      .rotate()
      .resize({
        width: MAX_IMAGE_EDGE,
        height: MAX_IMAGE_EDGE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
    return { buffer: optimized, ext: "webp", contentType: "image/webp" };
  } catch (e) {
    console.error("Image optimization failed, storing original:", e instanceof Error ? e.message : e);
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const oldUrl = formData.get("oldUrl") as string | null;
    if (oldUrl) await deleteFile(oldUrl);

    const original = Buffer.from(await file.arrayBuffer());
    const optimized = await optimizeImage(original, file.type || "");
    const buffer = optimized?.buffer ?? original;
    const ext = optimized?.ext ?? file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const contentType = optimized?.contentType ?? (file.type || "application/octet-stream");
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const key = `uploads/${filename}`;

    if (hasFileStorage()) {
      const stored = await filesClient().upload(key, buffer, { contentType });
      const storedKey = stored.key || key;
      // The bucket is private: the key is the stored value, reads need a presigned URL.
      return NextResponse.json({ url: storedKey, key: storedKey });
    }

    // Serverless filesystems are read-only, so the local-disk fallback only
    // applies when running `next dev` on a machine with a writable project.
    if (process.env.VERCEL || process.env.VERCEL_ENV === "production") {
      return NextResponse.json(
        {
          error:
            "Object storage not configured — set AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY for the Neon uploads bucket",
        },
        { status: 500 },
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);
    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch (e) {
    console.error("Upload error:", e instanceof Error ? e.message : e);
    console.error("Stack:", e instanceof Error ? e.stack : "");
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Diagnostic: on serverless hosts `sharp`'s native library may be missing from
    // the deployed function, which silently disables WebP conversion.
    let sharpStatus: string;
    try {
      const { default: sharp } = await import("sharp");
      sharpStatus = `ok ${sharp.versions?.sharp ?? ""}`.trim();
    } catch (e) {
      sharpStatus = `error: ${e instanceof Error ? e.message : String(e)}`;
    }

    return NextResponse.json({
      env: process.env.VERCEL_ENV || "not set",
      provider: "neon-object-storage",
      bucket: UPLOADS_BUCKET,
      hasFileStorage: hasFileStorage(),
      node: process.version,
      sharp: sharpStatus,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
