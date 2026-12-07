import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { deleteFile } from "@/lib/delete-file";
import { filesClient, hasFileStorage, UPLOADS_BUCKET } from "@/lib/files";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const oldUrl = formData.get("oldUrl") as string | null;
    if (oldUrl) await deleteFile(oldUrl);

    const ext = file.name.split(".").pop();
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const key = `uploads/${filename}`;

    if (hasFileStorage()) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const stored = await filesClient().upload(key, buffer, {
        contentType: file.type || "application/octet-stream",
      });
      const storedKey = stored.key || key;
      // The bucket is private: the key is the stored value, reads need a presigned URL.
      return NextResponse.json({ url: storedKey, key: storedKey });
    }

    if (process.env.VERCEL_ENV === "production") {
      return NextResponse.json(
        {
          error:
            "Object storage not configured — set AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY for the Neon uploads bucket",
        },
        { status: 500 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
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
    return NextResponse.json({
      env: process.env.VERCEL_ENV || "not set",
      provider: "neon-object-storage",
      bucket: UPLOADS_BUCKET,
      hasFileStorage: hasFileStorage(),
      node: process.version,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
