import { createFileRoute, redirect } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { purchaseAction } from "@/components/purchases/purchase-display";
import { PurchaseForm } from "@/components/purchases/purchase-form";
import { purchaseQueryOptions } from "@/hooks/use-purchases";

export const Route = createFileRoute("/_auth/purchases/$purchaseId/edit")({
  loader: async ({ context: { queryClient }, params: { purchaseId } }) => {
    const purchase = await queryClient.query(purchaseQueryOptions(purchaseId));

    if (purchaseAction(purchase.status) !== "edit") {
      throw redirect({
        to: "/purchases/$purchaseId",
        params: { purchaseId },
        replace: true,
      });
    }

    return { draft: purchase };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { draft } = Route.useLoaderData();

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        description={draft.folio}
        icon={ClipboardList}
        title="Editar borrador de compra"
      />
      <PurchaseForm draft={draft} key={draft.id} />
    </div>
  );
}
