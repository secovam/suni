import { canCancelOrder } from "@suni/db/validation/purchase-orders";
import { Button } from "@suni/ui/components/button";
import { cn } from "@suni/ui/lib/utils";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Truck } from "lucide-react";
import { useRef } from "react";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/page-header";
import { CancelOrderButton } from "@/components/purchases/purchase-actions";
import {
  DetailList,
  OrderLines,
  SideCard,
  TotalFigure,
} from "@/components/purchases/purchase-details";
import {
  formatDateTime,
  purchaseAmount,
  purchaseItemCount,
} from "@/components/purchases/purchase-display";
import { PurchaseStatus } from "@/components/purchases/purchase-status";
import {
  purchaseOrderQueryOptions,
  useGetPurchaseOrder,
} from "@/hooks/use-purchase-orders";

export const Route = createFileRoute(
  "/_auth/purchases/$purchaseId/orders/$orderId"
)({
  loader: async ({ context: { queryClient }, params }) => {
    const order = await queryClient.query(
      purchaseOrderQueryOptions(params.orderId)
    );

    if (order.purchaseId !== params.purchaseId) {
      throw redirect({
        to: "/purchases/$purchaseId/orders/$orderId",
        params: { purchaseId: order.purchaseId, orderId: order.id },
        replace: true,
      });
    }

    return { breadcrumbLabel: order.folio };
  },
  component: RouteComponent,
  errorComponent: () => (
    <div className="flex flex-col items-center gap-3 p-8 text-center">
      <p className="text-destructive text-sm" role="alert">
        No se pudo cargar la orden de compra. Puede que ya no exista.
      </p>
      <Button
        nativeButton={false}
        render={<Link to="/purchases" />}
        variant="outline"
      >
        Volver a las órdenes de compra
      </Button>
    </div>
  ),
});

function RouteComponent() {
  const { orderId } = Route.useParams();
  const { data: order } = useGetPurchaseOrder(orderId);
  const can = Route.useRouteContext({ select: (ctx) => ctx.can });
  const finalFocus = useRef<HTMLDivElement>(null);
  const cancelled = order.status === "cancelled";

  const cancellable =
    order.cancelledAt === null && canCancelOrder(order.purchase.status);

  const purchaseEntries: [string, ReactNode][] = [
    [
      "Folio",
      <Link
        className="text-primary font-medium hover:underline"
        key="folio"
        params={{ purchaseId: order.purchaseId }}
        to="/purchases/$purchaseId"
      >
        {order.purchase.folio}
      </Link>,
    ],
    ["Creada", formatDateTime(order.purchase.createdAt)],
  ];

  if (order.cancelledAt) {
    purchaseEntries.push([
      "Orden cancelada",
      formatDateTime(order.cancelledAt),
    ]);
  }

  return (
    <div
      className="flex min-w-0 flex-col gap-6 focus:outline-none"
      ref={finalFocus}
      tabIndex={-1}
    >
      <PageHeader
        actions={
          cancellable ? (
            <CancelOrderButton finalFocus={finalFocus} orderId={order.id} />
          ) : undefined
        }
        description={
          <>
            {order.supplierName} · {purchaseItemCount(order.items.length)}
            <span className="lg:hidden">
              {" "}
              · Total {purchaseAmount(order.total)}
            </span>
          </>
        }
        icon={Truck}
        title={order.folio}
        titleBadge={<PurchaseStatus status={order.status} />}
      />
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-labelledby="order-lines-title"
          className="bg-card min-w-0 overflow-hidden rounded-xl border"
        >
          <h2 className="px-4 py-3 font-semibold" id="order-lines-title">
            Partidas
          </h2>
          <div className={cn("border-t", cancelled && "text-muted-foreground")}>
            <OrderLines
              items={order.items}
              total={order.total}
              totalLabel={cancelled ? "Total (cancelada)" : "Total"}
            />
          </div>
        </section>
        <aside className="space-y-4 lg:sticky lg:top-4">
          {/* Phones already show the total in the header and under the lines. */}
          <div className="hidden lg:block">
            <SideCard title="Resumen">
              <TotalFigure
                amount={order.total}
                label={cancelled ? "Total (cancelada)" : "Total"}
              />
            </SideCard>
          </div>
          <SideCard title="Proveedor">
            <DetailList
              entries={[
                [
                  "Nombre",
                  can({ supplier: ["read"] }) ? (
                    <Link
                      className="text-primary font-medium hover:underline"
                      key="supplier"
                      params={{ supplierId: order.supplierId }}
                      to="/suppliers/$supplierId"
                    >
                      {order.supplierName}
                    </Link>
                  ) : (
                    order.supplierName
                  ),
                ],
                ["RFC", order.supplierRfc],
              ]}
            />
          </SideCard>
          <SideCard title="Compra general">
            <DetailList entries={purchaseEntries} />
          </SideCard>
        </aside>
      </div>
    </div>
  );
}
