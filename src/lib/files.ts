import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";
import { UPLOADS_BUCKET } from "@/lib/file-url";

export { fileUrl, toObjectKey, UPLOADS_BUCKET } from "@/lib/file-url";

let client: Files | null = null;

/** Neon Object Storage is configured when the S3-compatible credentials are present. */
export function hasFileStorage() {
  return Boolean(
    process.env.AWS_ENDPOINT_URL_S3 &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY,
  );
}

export function filesClient() {
  if (!client) {
    client = new Files({ adapter: neon({ bucket: UPLOADS_BUCKET }) });
  }
  return client;
}

