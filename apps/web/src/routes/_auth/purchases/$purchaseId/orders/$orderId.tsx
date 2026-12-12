import { canCancelOrder } from "@suni/db/validation/purchase-orders";
import { Button } from "@suni/ui/components/button";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Truck } from "lucide-react";
import { useRef } from "react";

import { PageHeader } from "@/components/page-header";
import { CancelOrderButton } from "@/components/purchases/purchase-actions";
import { OrderCard } from "@/components/purchases/purchase-details";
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
  const finalFocus = useRef<HTMLDivElement>(null);

  const cancellable =
    order.cancelledAt === null && canCancelOrder(order.purchase.status);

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
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Orden {order.folio} de la compra{" "}
              <Link
                className="text-primary hover:underline"
                params={{ purchaseId: order.purchaseId }}
                to="/purchases/$purchaseId"
              >
                {order.purchase.folio}
              </Link>
            </span>
            <PurchaseStatus status={order.status} />
          </div>
        }
        icon={Truck}
        title={order.supplierName}
      />
      <OrderCard order={order} />
    </div>
  );
}
