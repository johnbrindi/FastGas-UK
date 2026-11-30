import { ShieldAlert } from "lucide-react";

export function ComplianceNotice({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-start gap-2.5 rounded-md border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive ${className}`} role="note">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>
        <strong>Strictly for professional culinary use.</strong> Age verification (18+) is required for all orders containing gas products. Not for
        inhalation or human consumption.
      </p>
    </div>
  );
}
