"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

type Item = { id: string; title: string; linkUrl: string | null; linkLabel: string | null };

export function AnnouncementBar({ items }: { items: Item[] }) {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [items.length]);

  if (!items.length || dismissed) return null;
  const item = items[index % items.length];
  return (
    <div className="relative bg-[#0a1628] text-white">
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-center gap-3 px-10 text-xs sm:text-sm" aria-live="polite">
        <span className="inline-flex items-center gap-2 truncate font-medium">
          {/* Bitcoin icon */}
          <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-[#f7931a]" fill="currentColor" aria-hidden>
            <path d="M23.638 14.904c-1.602 6.43-8.113 10.34-14.542 8.736C2.67 22.05-1.244 15.525.362 9.105 1.962 2.67 8.475-1.243 14.9.358c6.43 1.605 10.342 8.115 8.738 14.546z"/>
            <path fill="#fff" d="M17.332 10.14c.187-1.325-.812-2.037-2.195-2.513l.449-1.8-1.095-.272-.437 1.754c-.288-.072-.584-.14-.878-.206l.44-1.763-1.094-.273-.449 1.8c-.238-.054-.473-.108-.701-.164l.001-.007-1.51-.377-.291 1.17s.812.186.794.197c.443.11.523.405.51.638l-.512 2.054c.03.008.07.019.113.036l-.114-.029-.718 2.879c-.054.135-.192.337-.502.26.011.016-.794-.199-.794-.199l-.542 1.252 1.424.355c.265.066.524.135.78.2l-.453 1.816 1.093.272.449-1.802c.299.081.59.156.874.228l-.447 1.792 1.094.273.453-1.812c1.868.354 3.273.211 3.864-1.479.476-1.359-.024-2.142-1.006-2.653.715-.165 1.254-.635 1.397-1.606zm-2.502 3.509c-.339 1.358-2.634.624-3.377.44l.602-2.413c.743.185 3.126.552 2.775 1.973zm.339-3.527c-.308 1.237-2.21.609-2.828.455l.546-2.188c.619.154 2.609.441 2.282 1.733z"/>
          </svg>
          {item.title}
        </span>
        {item.linkUrl && (
          <Link href={item.linkUrl} className="shrink-0 font-semibold text-[#7dc47d] underline underline-offset-2 hover:no-underline">
            {item.linkLabel ?? "Learn more"}
          </Link>
        )}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/60 hover:text-white"
        aria-label="Dismiss announcement"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}
