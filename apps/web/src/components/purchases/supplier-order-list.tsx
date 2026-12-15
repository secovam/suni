import type { AppRouterOutputs } from "@suni/api/routers/index";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { useListPurchaseOrders } from "@/hooks/use-purchase-orders";

import { purchaseAmount, purchaseItemCount } from "./purchase-display";
import { ROW_GRID, ROW_LINK, RowHeader } from "./purchase-row";
import { PurchaseStatus } from "./purchase-status";
import { PurchaseStatusView } from "./purchase-status-view";
import type { PurchaseView } from "./purchase-status-view";

type Order = AppRouterOutputs["purchaseOrders"]["list"][number];

const COLUMNS = "@4xl:grid-cols-[7rem_9rem_7.5rem_minmax(0,1fr)_8.5rem_8rem]";

const dateFormat = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeZone: "America/Mexico_City",
});

function SupplierOrderRow({ order }: { order: Order }) {
  return (
    <li className={`${ROW_GRID} ${COLUMNS}`}>
      <Link
        className={`${ROW_LINK} order-1 @4xl:order-none`}
        params={{ purchaseId: order.purchaseId, orderId: order.id }}
        to="/purchases/$purchaseId/orders/$orderId"
      >
        {order.folio}
      </Link>
      <p className="text-muted-foreground order-3 text-xs whitespace-nowrap @4xl:order-none @4xl:text-sm">
        Compra {order.purchase.folio}
      </p>
      <p className="text-muted-foreground order-5 text-xs @4xl:order-none @4xl:text-sm">
        {dateFormat.format(order.purchase.createdAt)}
        <span className="@4xl:hidden">
          {" "}
          · {purchaseItemCount(order.itemCount)}
        </span>
      </p>
      <p className="text-muted-foreground hidden text-sm tabular-nums @4xl:block">
        {purchaseItemCount(order.itemCount)}
      </p>
      <p className="order-2 text-right text-sm font-semibold tabular-nums @4xl:order-none">
        {purchaseAmount(order.total)}
      </p>
      <div className="order-4 justify-self-end @4xl:order-none @4xl:justify-self-start">
        <PurchaseStatus status={order.status} />
      </div>
    </li>
  );
}

export function SupplierOrderList({ supplierId }: { supplierId: string }) {
  const [view, setView] = useState<PurchaseView>("all");

  return (
    <div className="bg-card overflow-hidden rounded-xl border">
      <PurchaseStatusView
        empty={{
          title: "Sin órdenes de compra",
          description:
            "Las órdenes que se generen para este proveedor aparecerán aquí.",
        }}
        header={
          <RowHeader
            className={COLUMNS}
            columns={[
              { label: "Orden" },
              { label: "Compra" },
              { label: "Fecha" },
              { label: "Partidas" },
              { label: "Total", end: true },
              { label: "Estado" },
            ]}
          />
        }
        onViewChange={setView}
        query={useListPurchaseOrders({ supplierId })}
        renderEntry={(order) => (
          <SupplierOrderRow key={order.id} order={order} />
        )}
        view={view}
      />
    </div>
  );
}
