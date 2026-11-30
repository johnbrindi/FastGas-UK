import type { OrderStatus } from "@prisma/client";
import { ORDER_STATUS_LABEL } from "@/lib/orders";
import { formatDateTime } from "@/lib/utils";

export function OrderTimeline({ events }: { events: { id: string; status: OrderStatus; note: string | null; createdAt: Date }[] }) {
  return (
    <ol className="relative space-y-4 border-l pl-4 text-sm">
      {events.map((e, i) => (
        <li key={e.id} className="relative">
          <span className={`absolute -left-[21px] top-1 size-2.5 rounded-full ${i === events.length - 1 ? "bg-accent" : "bg-muted-foreground/40"}`} aria-hidden />
          <p className="font-medium">{ORDER_STATUS_LABEL[e.status]}</p>
          {e.note && <p className="text-xs text-muted-foreground">{e.note}</p>}
          <p className="text-xs text-muted-foreground">{formatDateTime(e.createdAt)}</p>
        </li>
      ))}
    </ol>
  );
}
