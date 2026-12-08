"use client";

import { useRef, useState } from "react";
import { FileText } from "lucide-react";
import { fileUrl } from "@/lib/file-url";

export default function FileUpload({
  value,
  onChange,
  accept = "image/*",
}: {
  value: string;
  onChange: (url: string) => void;
  accept?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const isPdf = accept.includes("pdf");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (
        value &&
        (value.startsWith("uploads/") ||
          value.startsWith("/uploads/") ||
          value.startsWith("http"))
      )
        formData.append("oldUrl", value);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      // A crashed request handler answers with an HTML error page, so parse the
      // body defensively instead of assuming JSON.
      const raw = await res.text();
      let data: { url?: string; key?: string; error?: string } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(
          `Upload failed (HTTP ${res.status}). The server did not return JSON — check the deployment logs.`,
        );
      }
      if (!res.ok) throw new Error(data.error || `Upload failed (HTTP ${res.status})`);
      if (data.url) onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        {value && (
          <>
            {isPdf ? (
              <div className="size-12 rounded border flex items-center justify-center bg-muted shrink-0">
                <FileText className="size-5 text-muted-foreground" />
              </div>
            ) : accept.includes("video") ? (
              <video src={fileUrl(value)} className="size-12 rounded border object-cover shrink-0" />
            ) : (
              <img src={fileUrl(value)} alt="" className="size-12 rounded border object-cover shrink-0" />
            )}
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-2 py-1 border border-border rounded-lg text-xs text-red-500 hover:bg-muted cursor-pointer"
            >
              Clear
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="px-3 py-1.5 border border-border rounded-lg text-xs hover:bg-muted cursor-pointer disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Choose File"}
        </button>
        <input ref={inputRef} type="file" accept={accept} onChange={handleFile} className="hidden" />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
