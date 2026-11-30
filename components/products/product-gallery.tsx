"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: { url: string; alt: string | null }[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-md border bg-secondary">
        {current ? (
          <Image src={current.url} alt={current.alt ?? name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-6" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No image</div>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              onClick={() => setActive(i)}
              className={cn("relative aspect-square overflow-hidden rounded-md border bg-secondary", i === active ? "border-accent ring-2 ring-accent/30" : "hover:border-foreground/30")}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === active}
            >
              <Image src={img.url} alt="" fill sizes="96px" className="object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
