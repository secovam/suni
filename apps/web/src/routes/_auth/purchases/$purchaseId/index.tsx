import { Button } from "@suni/ui/components/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, ClipboardList } from "lucide-react";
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
import { purchaseAmount } from "@/components/purchases/purchase-display";
import { PurchaseStatus } from "@/components/purchases/purchase-status";
import { useGetPurchase } from "@/hooks/use-purchases";

export const Route = createFileRoute("/_auth/purchases/$purchaseId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { purchaseId } = Route.useParams();
  const { data: purchase } = useGetPurchase(purchaseId);
  const finalFocus = useRef<HTMLDivElement>(null);

  const suppliers =
    purchase.supplierCount === 1
      ? purchase.orders[0]?.supplierName
      : `${purchase.supplierCount} proveedores`;

  // Cancelled orders go last so the live ones lead.
  const orders = [
    ...purchase.orders.filter((order) => order.status !== "cancelled"),
    ...purchase.orders.filter((order) => order.status === "cancelled"),
  ];

  return (
    <div
      className="flex min-w-0 flex-col gap-6 focus:outline-none"
      ref={finalFocus}
      tabIndex={-1}
    >
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-2">
            {purchase.status === "cancelled" ? null : (
              <CancelPurchaseButton
                finalFocus={finalFocus}
                purchase={purchase}
              />
            )}
            <PurchaseActions finalFocus={finalFocus} purchase={purchase} />
          </div>
        }
        description={
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              {suppliers ?? "Sin proveedores"}
              {/* The side summary shows the total on wide screens. */}
              <span className="lg:hidden">
                {" "}
                · Total vigente {purchaseAmount(purchase.activeTotal)}
              </span>
            </span>
            {purchase.partiallyCancelled ? (
              <PurchaseStatus partiallyCancelled status={purchase.status} />
            ) : null}
          </div>
        }
        icon={ClipboardList}
        title={purchase.folio}
        titleBadge={<PurchaseStatus status={purchase.status} />}
      />
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <h2 className="sr-only">Órdenes por proveedor</h2>
          {orders.map((order) => (
            <OrderCard
              action={
                <Button
                  nativeButton={false}
                  render={
                    <Link
                      params={{ purchaseId, orderId: order.id }}
                      to="/purchases/$purchaseId/orders/$orderId"
                    />
                  }
                  size="sm"
                  variant="link"
                >
                  Ver orden
                  <span className="sr-only"> {order.folio}</span>
                  <ChevronRight aria-hidden />
                </Button>
              }
              key={order.id}
              order={order}
              showStatus={order.status !== purchase.status}
            />
          ))}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-4">
          <PurchaseSummary purchase={purchase} />
        </aside>
      </div>
    </div>
  );
}
