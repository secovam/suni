import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  nextPurchaseStep,
  purchaseOrderItemSchema,
} from "@suni/db/validation/purchase-orders";
import {
  formatCents,
  linesCents,
  toBaseQuantity,
} from "@suni/db/validation/units";

import { formatMxn } from "@/utils/format-money";

import type { LineInfo } from "./group-by-supplier";
import type { PurchaseItem } from "./purchase-form-api";

export function purchaseAmount(value: string | null) {
  return value === null ? "Pendiente" : formatMxn(value);
}

/** Null while any line has an invalid quantity or price. */
export function estimatePurchaseTotal(
  items: PurchaseItem[],
  lookup: (item: PurchaseItem) => LineInfo | undefined
) {
  const parsed = purchaseOrderItemSchema.array().safeParse(items);

  if (
    !parsed.success ||
    parsed.data.some(
      (item) => item.presentationId && !Number.isInteger(Number(item.quantity))
    )
  ) {
    return null;
  }

  return formatCents(
    linesCents(
      parsed.data.map((item) => {
        const line = lookup(item);

        return {
          quantity: line
            ? toBaseQuantity(item.quantity, line.unit)
            : item.quantity,
          unitPrice: line?.price ?? null,
        };
      })
    )
  );
}

export function purchaseItemCount(count: number) {
  return count === 1 ? "1 partida" : `${count} partidas`;
}

type Status = AppRouterOutputs["purchases"]["get"]["status"];

export type BadgeStatus = Status | "partial";

export const PURCHASE_STATUS_COLOR = {
  draft: "bg-muted text-muted-foreground",
  generated: "bg-primary/10 text-primary",
  sent: "bg-accent text-accent-foreground",
  confirmed:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  partial: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
} satisfies Record<BadgeStatus, string>;

/** The one thing staff can do next: edit a draft, or move it a step forward. */
export function purchaseAction(status: Status) {
  return status === "draft" ? "edit" : nextPurchaseStep(status);
}
