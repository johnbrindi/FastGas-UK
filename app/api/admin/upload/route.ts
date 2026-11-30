import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

// Vercel limits function request bodies to 4.5MB.
const MAX_BYTES = 4 * 1024 * 1024;

// Identify by magic bytes rather than trusting the client-supplied type. SVG is deliberately excluded (script risk).
function sniff(buf: Uint8Array): string | null {
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  const ascii = (s: number, e: number) => String.fromCharCode(...buf.slice(s, e));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "image/avif";
  return null;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Not authorised" }, { status: 403 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Images must be 4MB or smaller" }, { status: 413 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mimeType = sniff(bytes);
  if (!mimeType) return NextResponse.json({ error: "Upload a PNG, JPEG, WebP or AVIF image" }, { status: 415 });

  const asset = await db.mediaAsset.create({
    data: { filename: file.name.slice(0, 200), mimeType, size: bytes.byteLength, data: Buffer.from(bytes) },
    select: { id: true },
  });
  return NextResponse.json({ url: `/api/media/${asset.id}` });
}
