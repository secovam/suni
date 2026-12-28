import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Pencil, Package } from "lucide-react";
import { useRef, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { ProductFormDialog } from "@/components/products/product-form-dialog";
import { ProductPresentations } from "@/components/products/product-presentations";
import { ArchiveToggleButton } from "@/components/shared/archive-toggle-button";
import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import {
  productQueryOptions,
  useGetProduct,
  useSetProductArchived,
} from "@/hooks/use-products";

export const Route = createFileRoute("/_auth/products/$productId/")({
  loader: async ({ context: { queryClient }, params: { productId } }) => {
    const product = await queryClient.query(productQueryOptions(productId));

    return { breadcrumbLabel: product.name };
  },
  component: RouteComponent,
  errorComponent: () => (
    <div className="flex flex-col items-center gap-3 p-8 text-center">
      <p className="text-destructive text-sm" role="alert">
        No se pudo cargar el producto. Puede que ya no exista.
      </p>
      <Button
        nativeButton={false}
        render={<Link to="/products" />}
        variant="outline"
      >
        Volver al catálogo
      </Button>
    </div>
  ),
});

function RouteComponent() {
  const { productId } = Route.useParams();
  const { data: product } = useGetProduct(productId);
  const can = Route.useRouteContext({ select: (ctx) => ctx.can });
  const canCreate = can({ product: ["create"] });
  const canUpdate = can({ product: ["update"] });
  const canArchive = can({ product: ["archive"] });
  const router = useRouter();
  const [dialog, setDialog] = useState<"edit" | "status">();
  const statusButton = useRef<HTMLButtonElement>(null);
  const archive = useSetProductArchived();
  const isArchived = !!product.archived;
  const showEdit = canUpdate && !isArchived;

  const archiveButton = canArchive ? (
    <ArchiveToggleButton
      archived={isArchived}
      onClick={() => setDialog("status")}
      ref={statusButton}
    />
  ) : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          showEdit || canArchive ? (
            <>
              {showEdit ? (
                <Button onClick={() => setDialog("edit")}>
                  <Pencil aria-hidden />
                  Editar
                </Button>
              ) : null}
              {archiveButton}
            </>
          ) : undefined
        }
        description={
          isArchived ? <Badge variant="secondary">Archivado</Badge> : undefined
        }
        icon={Package}
        title={product.name}
      />
      <ProductPresentations
        canArchive={canArchive && !isArchived}
        canCreate={canCreate && !isArchived}
        canUpdate={canUpdate && !isArchived}
        product={product}
      />
      {canUpdate ? (
        <ProductFormDialog
          product={product}
          onOpenChange={(open) => setDialog(open ? "edit" : undefined)}
          // The breadcrumb reads the name from the loader, which mutations do not refresh.
          onSuccess={() => router.invalidate()}
          open={dialog === "edit"}
        />
      ) : null}
      {canArchive ? (
        <ChangeStatusDialog
          entity={product}
          finalFocus={statusButton}
          mutation={archive}
          noun="el producto"
          onOpenChange={(open) => setDialog(open ? "status" : undefined)}
          open={dialog === "status"}
        />
      ) : null}
    </div>
  );
}
