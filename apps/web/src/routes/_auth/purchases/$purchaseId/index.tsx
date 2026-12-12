import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ClipboardList, Truck } from "lucide-react";
import { useRef } from "react";

import { PageHeader } from "@/components/page-header";
import {
  CancelPurchaseButton,
  PurchaseActions,
} from "@/components/purchases/purchase-actions";
import {
  OrderCard,
  PurchaseSummary,
} from "@/components/purchases/purchase-details";
import { PurchaseStatus } from "@/components/purchases/purchase-status";
import { useGetPurchase } from "@/hooks/use-purchases";

export const Route = createFileRoute("/_auth/purchases/$purchaseId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { purchaseId } = Route.useParams();
  const { data: purchase } = useGetPurchase(purchaseId);
  const finalFocus = useRef<HTMLDivElement>(null);
  const [onlyOrder] = purchase.orders.length === 1 ? purchase.orders : [];

  return (
    <div
      className="flex min-w-0 flex-col gap-6 focus:outline-none"
      ref={finalFocus}
      tabIndex={-1}
    >
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-2">
            <PurchaseActions finalFocus={finalFocus} purchase={purchase} />
            {purchase.status === "cancelled" ? null : (
              <CancelPurchaseButton
                finalFocus={finalFocus}
                purchase={purchase}
              />
            )}
          </div>
        }
        description={
          <div className="flex flex-wrap items-center gap-2">
            <span>{purchase.folio}</span>
            <PurchaseStatus
              partiallyCancelled={purchase.partiallyCancelled}
              status={purchase.status}
            />
          </div>
        }
        icon={onlyOrder ? Truck : ClipboardList}
        title={onlyOrder?.supplierName ?? "Compra general"}
      />
      <div className="space-y-4">
        <PurchaseSummary purchase={purchase} />
        {purchase.orders.map((order) => (
          <OrderCard key={order.id} order={order}>
            <div className="flex justify-end border-t px-4 py-2">
              <Link
                className="text-primary inline-flex items-center gap-1 text-xs font-medium hover:underline"
                params={{ purchaseId, orderId: order.id }}
                to="/purchases/$purchaseId/orders/$orderId"
              >
                Ver orden individual{" "}
                <ArrowUpRight aria-hidden className="size-3" />
              </Link>
            </div>
          </OrderCard>
        ))}
      </div>
    </div>
  );
}
