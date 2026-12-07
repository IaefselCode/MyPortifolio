import { NextResponse } from "next/server";
import { filesClient, hasFileStorage, UPLOADS_BUCKET } from "@/lib/files";

// The bucket is private, so reading means handing the browser a signed URL.
// A redirect keeps ranges (video seeking) and byte serving with the bucket
// instead of piping every file through the route handler.
const URL_TTL_SECONDS = 300;

function notFound() {
  return new NextResponse("Not found", { status: 404 });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  const { key: segments } = await params;
  const key = segments.join("/");

  if (!key.startsWith(`${UPLOADS_BUCKET}/`) || !hasFileStorage()) return notFound();

  try {
    const signedUrl = await filesClient().url(key, { expiresIn: URL_TTL_SECONDS });
    return NextResponse.redirect(signedUrl, {
      status: 307,
      // The redirect itself must not outlive the signature it carries.
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    console.error("File URL error:", e instanceof Error ? e.message : e);
    return notFound();
  }
}
