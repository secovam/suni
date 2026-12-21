import { productListSchema } from "@suni/db/validation/products";
import { Button } from "@suni/ui/components/button";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { Plus, Package } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { PageHeader } from "@/components/page-header";
import { ProductFilters } from "@/components/products/product-filters";
import { ProductFormDialog } from "@/components/products/product-form-dialog";
import { ProductTable } from "@/components/products/product-table";
import { matchingName } from "@/components/shared/filters";
import { StatusTabs } from "@/components/shared/status-tabs";
import { useListProducts } from "@/hooks/use-products";

/* oxlint-disable promise/prefer-await-to-then, github/no-then -- zod `.catch()` is not Promise.catch */
const searchSchema = productListSchema.extend({
  name: z.string().default("").catch(""),
  status: productListSchema.shape.status.catch("active"),
});
/* oxlint-enable promise/prefer-await-to-then, github/no-then */

const defaultFilters = searchSchema.parse({});

const LIST_COPY = {
  loading: "Cargando productos",
  error: "No se pudieron cargar los productos",
  notFound: "No se encontraron productos",
  empty: "No hay productos para mostrar",
  emptyHint: "Los productos registrados aparecerán aquí",
};

export const Route = createFileRoute("/_auth/products/")({
  validateSearch: searchSchema,
  search: { middlewares: [stripSearchParams(defaultFilters)] },
  component: RouteComponent,
});

function RouteComponent() {
  const { name, status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const can = Route.useRouteContext({ select: (ctx) => ctx.can });
  const canCreate = can({ product: ["create"] });
  const query = useListProducts({ status });
  const products = matchingName(query.data ?? [], name);
  const [creating, setCreating] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          canCreate ? (
            <Button onClick={() => setCreating(true)}>
              <Plus aria-hidden />
              Nuevo producto
            </Button>
          ) : undefined
        }
        description="Consulta y administra productos y sus presentaciones."
        icon={Package}
        title="Catálogo de productos"
      />
      <StatusTabs
        onValueChange={(next) =>
          navigate({
            search: (prev) => ({ ...prev, status: next }),
            replace: true,
          })
        }
        value={status}
      >
        <ProductFilters />
        <ProductTable
          copy={LIST_COPY}
          hasFilters={name.trim() !== ""}
          products={products}
          query={query}
        />
      </StatusTabs>
      {canCreate ? (
        <ProductFormDialog
          onOpenChange={setCreating}
          onSuccess={(productId) =>
            navigate({
              to: "/products/$productId",
              params: { productId },
            })
          }
          open={creating}
        />
      ) : null}
    </div>
  );
}
