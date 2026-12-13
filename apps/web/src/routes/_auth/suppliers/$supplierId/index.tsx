import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@suni/ui/components/tabs";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Archive, ArchiveRestore, Pencil, Truck } from "lucide-react";
import { useRef, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { SupplierOrderList } from "@/components/purchases/supplier-order-list";
import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import { SupplierData } from "@/components/suppliers/supplier-data";
import { SupplierIngredients } from "@/components/suppliers/supplier-ingredients";
import {
  supplierQueryOptions,
  useGetSupplier,
  useSetSupplierArchived,
} from "@/hooks/use-suppliers";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/_auth/suppliers/$supplierId/")({
  loader: async ({ context: { queryClient }, params: { supplierId } }) => {
    const supplier = await queryClient.query(supplierQueryOptions(supplierId));

    return { breadcrumbLabel: supplier.name };
  },
  component: RouteComponent,
  errorComponent: () => (
    <div className="flex flex-col items-center gap-3 p-8 text-center">
      <p className="text-destructive text-sm" role="alert">
        No se pudo cargar el proveedor. Puede que ya no exista.
      </p>
      <Button
        nativeButton={false}
        render={<Link to="/suppliers" />}
        variant="outline"
      >
        Volver a proveedores
      </Button>
    </div>
  ),
});

const UPCOMING_TABS = [
  { value: "quotes", label: "Cotizaciones" },
  { value: "files", label: "Documentos Fiscales" },
  { value: "billing-portal", label: "Portal de facturación" },
] as const;

function RouteComponent() {
  const { supplierId } = Route.useParams();
  const { data: supplier } = useGetSupplier(supplierId);
  const role = Route.useRouteContext({ select: (ctx) => ctx.role });

  const canUpdate = authClient.admin.checkRolePermission({
    role,
    permissions: { supplier: ["update"] },
  });

  const canArchive = authClient.admin.checkRolePermission({
    role,
    permissions: { supplier: ["archive"] },
  });

  const canReadPurchases = authClient.admin.checkRolePermission({
    role,
    permissions: { purchase: ["read"] },
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const statusButton = useRef<HTMLButtonElement>(null);
  const archive = useSetSupplierArchived();
  const isArchived = !!supplier.archived;
  const showEdit = canUpdate && !isArchived;

  const archiveButton = canArchive ? (
    <Button
      onClick={() => setDialogOpen(true)}
      ref={statusButton}
      variant="outline"
    >
      {isArchived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
      {isArchived ? "Desarchivar" : "Archivar"}
    </Button>
  ) : null;

  const actions =
    showEdit || canArchive ? (
      <>
        {showEdit ? (
          <Button
            nativeButton={false}
            render={
              <Link params={{ supplierId }} to="/suppliers/$supplierId/edit" />
            }
          >
            <Pencil aria-hidden />
            Editar
          </Button>
        ) : null}
        {archiveButton}
      </>
    ) : undefined;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={actions}
        description={
          <div className="flex items-center gap-2">
            <span className="tabular-nums">RFC {supplier.rfc}</span>
            {isArchived ? <Badge variant="secondary">Archivado</Badge> : null}
          </div>
        }
        icon={Truck}
        title={supplier.name}
      />
      <Tabs defaultValue="general">
        <div className="overflow-x-auto">
          <TabsList
            aria-label="Secciones del proveedor"
            className="w-max min-w-full"
          >
            <TabsTrigger value="general">Datos generales</TabsTrigger>
            <TabsTrigger value="catalog">Catálogo de productos</TabsTrigger>
            {canReadPurchases ? (
              <TabsTrigger value="orders">Órdenes de compra</TabsTrigger>
            ) : null}
            {UPCOMING_TABS.map(({ value, label }) => (
              <TabsTrigger disabled key={value} value={value}>
                {label}
                <Badge variant="secondary">Pronto</Badge>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="general">
          <SupplierData supplier={supplier} />
        </TabsContent>
        <TabsContent value="catalog">
          <SupplierIngredients supplierId={supplierId} />
        </TabsContent>
        {canReadPurchases ? (
          <TabsContent value="orders">
            <SupplierOrderList supplierId={supplierId} />
          </TabsContent>
        ) : null}
      </Tabs>
      {canArchive ? (
        <ChangeStatusDialog
          entity={supplier}
          finalFocus={statusButton}
          mutation={archive}
          noun="al proveedor"
          onOpenChange={setDialogOpen}
          open={dialogOpen}
        />
      ) : null}
    </div>
  );
}
