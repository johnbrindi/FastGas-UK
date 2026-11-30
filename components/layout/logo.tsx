export function Logo({ name, inverted, wordmark }: { name: string; inverted?: boolean; wordmark?: boolean }) {
  if (wordmark) {
    return (
      <span className={`font-serif text-[1.45rem] font-bold leading-none tracking-tight sm:text-[1.7rem] ${inverted ? "text-white" : "text-[#493ba6]"}`}>
        {name}
      </span>
    );
  }
  const [first, ...rest] = name.split(" ");
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="4" fill={inverted ? "#fcfcfc" : "#020202"} />
        <path d="M11 9h10v3h-3.2v11h-3.6V12H11z" fill="#7dc47d" />
        <circle cx="16" cy="7" r="1.6" fill={inverted ? "#020202" : "#fcfcfc"} />
      </svg>
      <span className="leading-none">
        <span className={`block font-serif text-lg font-bold tracking-tight ${inverted ? "text-white" : ""}`}>{first}</span>
        {rest.length > 0 && (
          <span className={`block text-[10px] font-semibold uppercase tracking-[0.3em] ${inverted ? "text-white/60" : "text-[#7dc47d]"}`}>
            {rest.join(" ")}
          </span>
        )}
      </span>
    </span>
  );
}
