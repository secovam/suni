import type { PurchaseStatus } from "@suni/db/schema/purchase-enums";
import { formatCents, linesCents } from "@suni/db/validation/units";
import type { PricedLine } from "@suni/db/validation/units";

interface OrderLines {
  cancelledAt: Date | null;
  items: PricedLine[];
}

export function orderStatus(
  purchaseStatus: PurchaseStatus,
  cancelledAt: Date | null
): PurchaseStatus {
  return cancelledAt ? "cancelled" : purchaseStatus;
}

export function orderTotal(items: PricedLine[]) {
  return formatCents(linesCents(items));
}

export function summarizePurchase(orders: OrderLines[]) {
  const active = orders.filter(({ cancelledAt }) => cancelledAt === null);

  return {
    supplierCount: orders.length,
    activeSupplierCount: active.length,
    partiallyCancelled: active.length > 0 && active.length < orders.length,
    activeTotal: orderTotal(active.flatMap(({ items }) => items)),
  };
}
