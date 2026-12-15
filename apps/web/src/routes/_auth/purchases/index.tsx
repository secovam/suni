import { purchaseViewSchema } from "@suni/db/validation/purchase-orders";
import { Button } from "@suni/ui/components/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, Plus } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { PurchaseFilters } from "@/components/purchases/purchase-filters";
import { PurchaseList } from "@/components/purchases/purchase-list";

export const Route = createFileRoute("/_auth/purchases/")({
  // A hand-edited URL drops its filters instead of breaking the page.
  validateSearch: (search) => purchaseViewSchema.safeParse(search).data ?? {},
  component: RouteComponent,
});

function RouteComponent() {
  const { status, ...filters } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        actions={
          <Button nativeButton={false} render={<Link to="/purchases/new" />}>
            <Plus aria-hidden />
            Nueva compra
          </Button>
        }
        description="Consulta compras generales y sus órdenes por proveedor."
        icon={ClipboardList}
        title="Órdenes de compra"
      />
      <div className="bg-card min-w-0 overflow-hidden rounded-xl border">
        <PurchaseList
          filters={filters}
          onViewChange={(view) =>
            navigate({
              search: (current) => ({
                ...current,
                status: view === "all" ? undefined : view,
              }),
              replace: true,
            })
          }
          toolbar={<PurchaseFilters />}
          view={status ?? "all"}
        />
      </div>
    </div>
  );
}
