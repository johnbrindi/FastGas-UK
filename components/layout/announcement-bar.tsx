"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { id: string; title: string; linkUrl: string | null; linkLabel: string | null };

export function AnnouncementBar({ items }: { items: Item[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [items.length]);
  if (!items.length) return null;
  const item = items[index % items.length];
  return (
    <div className="bg-primary text-primary-foreground">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-2 px-4 text-xs" aria-live="polite">
        <span className="truncate">{item.title}</span>
        {item.linkUrl && (
          <Link href={item.linkUrl} className="shrink-0 font-semibold text-[#a89cf5] underline-offset-2 hover:underline">
            {item.linkLabel ?? "Learn more"}
          </Link>
        )}
      </div>
    </div>
  );
}
