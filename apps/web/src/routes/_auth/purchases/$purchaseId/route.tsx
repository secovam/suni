import { Button } from "@suni/ui/components/button";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

import { purchaseQueryOptions } from "@/hooks/use-purchases";

export const Route = createFileRoute("/_auth/purchases/$purchaseId")({
  loader: async ({ context: { queryClient }, params: { purchaseId } }) => {
    const purchase = await queryClient.query(purchaseQueryOptions(purchaseId));

    return { breadcrumbLabel: purchase.folio };
  },
  component: Outlet,
  errorComponent: () => (
    <div className="flex flex-col items-center gap-3 p-8 text-center">
      <p className="text-destructive text-sm" role="alert">
        No se pudo cargar la compra. Puede que ya no exista.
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
