import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Archive, ArchiveRestore, Pencil, Package } from "lucide-react";
import { useRef, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { ProductFormDialog } from "@/components/products/product-form-dialog";
import { ProductPresentations } from "@/components/products/product-presentations";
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
  const router = useRouter();
  const [dialog, setDialog] = useState<"edit" | "status">();
  const statusButton = useRef<HTMLButtonElement>(null);
  const archive = useSetProductArchived();
  const isArchived = !!product.archived;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          <>
            {isArchived ? null : (
              <Button onClick={() => setDialog("edit")}>
                <Pencil aria-hidden />
                Editar
              </Button>
            )}
            <Button
              onClick={() => setDialog("status")}
              ref={statusButton}
              variant="outline"
            >
              {isArchived ? (
                <ArchiveRestore aria-hidden />
              ) : (
                <Archive aria-hidden />
              )}
              {isArchived ? "Desarchivar" : "Archivar"}
            </Button>
          </>
        }
        description={
          isArchived ? <Badge variant="secondary">Archivado</Badge> : undefined
        }
        icon={Package}
        title={product.name}
      />
      {isArchived ? (
        <p className="text-muted-foreground text-sm">
          Desarchiva el producto para ver sus presentaciones.
        </p>
      ) : (
        <ProductPresentations product={product} />
      )}
      <ProductFormDialog
        product={product}
        onOpenChange={(open) => setDialog(open ? "edit" : undefined)}
        // The breadcrumb reads the name from the loader, which mutations do not refresh.
        onSuccess={() => router.invalidate()}
        open={dialog === "edit"}
      />
      <ChangeStatusDialog
        entity={product}
        finalFocus={statusButton}
        mutation={archive}
        noun="el producto"
        onOpenChange={(open) => setDialog(open ? "status" : undefined)}
        open={dialog === "status"}
      />
    </div>
  );
}
