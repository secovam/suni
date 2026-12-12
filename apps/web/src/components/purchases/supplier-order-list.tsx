import type { AppRouterOutputs } from "@suni/api/routers/index";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Truck } from "lucide-react";

import { useListPurchaseOrders } from "@/hooks/use-purchase-orders";

import { purchaseAmount, purchaseItemCount } from "./purchase-display";
import { PurchaseStatus } from "./purchase-status";
import { PurchaseStatusGroups } from "./purchase-status-groups";

type Order = AppRouterOutputs["purchaseOrders"]["list"][number];

const dateFormat = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeZone: "America/Mexico_City",
});

function SupplierOrderRow({ order }: { order: Order }) {
  return (
    <li className="bg-card hover:border-primary/30 rounded-lg border transition-colors">
      <Link
        className="flex flex-wrap items-start justify-between gap-3 p-3"
        params={{ purchaseId: order.purchaseId, orderId: order.id }}
        to="/purchases/$purchaseId/orders/$orderId"
      >
        <div className="flex min-w-0 gap-3">
          <span className="bg-muted text-muted-foreground grid size-9 shrink-0 place-items-center rounded-lg">
            <Truck aria-hidden className="size-4" />
          </span>
          <div className="min-w-0 space-y-1">
            <p className="text-primary text-sm font-semibold">
              Orden {order.folio}
            </p>
            <p className="text-muted-foreground text-xs">
              Compra {order.purchase.folio}
            </p>
            <p className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-xs">
              <CalendarDays aria-hidden className="size-3.5" />
              {dateFormat.format(order.purchase.createdAt)} ·{" "}
              {purchaseItemCount(order.itemCount)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold tabular-nums">
            {purchaseAmount(order.total)}
          </span>
          <PurchaseStatus status={order.status} />
        </div>
      </Link>
    </li>
  );
}

export function SupplierOrderList({ supplierId }: { supplierId: string }) {
  return (
    <PurchaseStatusGroups
      emptyText="Este proveedor no tiene órdenes de compra."
      query={useListPurchaseOrders({ supplierId })}
      renderEntry={(order) => <SupplierOrderRow key={order.id} order={order} />}
    />
  );
}
