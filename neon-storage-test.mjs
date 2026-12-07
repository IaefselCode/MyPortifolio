import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const BUCKET = "uploads";
const KEY = "tests/neon-storage-check.txt";

const files = new Files({ adapter: neon({ bucket: BUCKET }) });

const body = [
  "Neon Object Storage smoke test",
  `bucket: ${BUCKET}`,
  `key: ${KEY}`,
  `uploaded: ${new Date().toISOString()}`,
  "",
].join("\n");

// 1. upload
const uploaded = await files.upload(KEY, body, {
  contentType: "text/plain; charset=utf-8",
});
console.log("UPLOAD ok:", JSON.stringify({ key: uploaded.key ?? KEY, size: uploaded.size, etag: uploaded.etag }));

// 2. list the bucket
const listed = await files.list();
const items = listed.items ?? listed.files ?? [];
console.log(`LIST ok: ${items.length} object(s) in "${BUCKET}"`);
for (const item of items) {
  console.log(`  - ${item.key}  ${item.size} bytes  ${item.contentType ?? item.content_type ?? ""}`);
}

// 3. read it back
const readBack = await files.download(KEY);
const bytes = new Uint8Array(await readBack.arrayBuffer());
const text = new TextDecoder().decode(bytes);
console.log(`DOWNLOAD ok: ${bytes.length} bytes`);
console.log("CONTENT >>>");
console.log(text);
console.log("<<< END");

// 4. presigned URL proves the object is really there
console.log("PRESIGN ok:", (await files.url(KEY)).split("?")[0]);

if (text !== body) {
  throw new Error("Read-back content does not match what was uploaded");
}
