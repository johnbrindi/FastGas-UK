"use client";

import Image from "next/image";
import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { Input } from "@/components/ui/form";

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Upload failed");
  return json.url as string;
}

/** Single image input: upload a file or paste a path/URL. Value is submitted under `name`. */
export function ImageField({ name, defaultValue }: { name: string; defaultValue?: string | null }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input id={name} name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/images/... or upload" />
        <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border bg-card px-3 text-sm hover:bg-secondary">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setBusy(true);
              setError(null);
              try {
                setUrl(await uploadImage(file));
              } catch (err) {
                setError((err as Error).message);
              } finally {
                setBusy(false);
                e.target.value = "";
              }
            }}
          />
        </label>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {url && (url.startsWith("/images/") || url.startsWith("/api/media/")) && (
        <div className="relative size-24 overflow-hidden rounded-md border bg-secondary">
          <Image src={url} alt="" fill sizes="96px" className="object-contain p-1" />
        </div>
      )}
    </div>
  );
}
