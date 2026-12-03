import type { AppRouterOutputs } from "@suni/api/routers/index";
import { PURCHASE_STATUS_LABELS } from "@suni/db/schema/purchase-enums";
import { cn } from "@suni/ui/lib/utils";

import type { BadgeStatus } from "./purchase-display";
import { PURCHASE_STATUS_COLOR } from "./purchase-display";

type Status = AppRouterOutputs["purchases"]["get"]["status"];

const LABELS = {
  ...PURCHASE_STATUS_LABELS,
  partial: "Cancelación parcial",
} satisfies Record<BadgeStatus, string>;

interface PurchaseStatusProps {
  status: Status;
  partiallyCancelled?: boolean;
}

export function PurchaseStatus({
  status,
  partiallyCancelled = false,
}: PurchaseStatusProps) {
  const shown = partiallyCancelled ? "partial" : status;

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
        PURCHASE_STATUS_COLOR[shown]
      )}
    >
      {LABELS[shown]}
    </span>
  );
}
