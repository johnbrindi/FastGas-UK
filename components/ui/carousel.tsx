"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Horizontal scroll-snap carousel: swipe on touch screens, arrow buttons on larger screens. */
export function Carousel({ children, label, className }: { children: React.ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const arrow = "absolute top-1/2 z-10 hidden size-8 -translate-y-1/2 items-center justify-center text-white/50 transition hover:text-white md:flex disabled:pointer-events-none disabled:opacity-0";

  return (
    <div className={cn("relative min-w-0", className)} role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={ref}
        onScroll={update}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div aria-hidden className={cn("pointer-events-none absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r from-[#0e0c0b] to-transparent transition-opacity md:block", edges.start && "opacity-0")} />
      <div aria-hidden className={cn("pointer-events-none absolute inset-y-0 right-0 hidden w-14 bg-gradient-to-l from-[#0e0c0b] to-transparent transition-opacity md:block", edges.end && "opacity-0")} />
      <button type="button" className={cn(arrow, "left-1 xl:-left-8")} onClick={() => scroll(-1)} disabled={edges.start} aria-label={`Previous ${label}`}>
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <button type="button" className={cn(arrow, "right-1 xl:-right-8")} onClick={() => scroll(1)} disabled={edges.end} aria-label={`More ${label}`}>
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </div>
  );
}
