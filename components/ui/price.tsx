import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

export function Price({
  current,
  original,
  currency,
  from,
  className,
}: {
  current: number;
  original?: number | null;
  currency: string;
  from?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      {from && <span className="text-xs text-muted-foreground">From</span>}
      <span className={cn("font-semibold", original ? "text-accent" : "text-foreground")}>{formatMoney(current, currency)}</span>
      {original ? <span className="text-sm text-muted-foreground line-through">{formatMoney(original, currency)}</span> : null}
    </div>
  );
}
