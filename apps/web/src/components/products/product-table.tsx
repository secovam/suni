import type { AppRouterOutputs } from "@suni/api/routers/index";
import { Badge } from "@suni/ui/components/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";
import { cn } from "@suni/ui/lib/utils";
import { Link, useRouteContext } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { useRef, useState } from "react";
import type { ComponentProps } from "react";

import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import { EntityStatus } from "@/components/shared/entity-grid";
import { RowActionsMenu } from "@/components/shared/row-actions-menu";
import { useSetProductArchived } from "@/hooks/use-products";

import { ProductFormDialog } from "./product-form-dialog";

type Product = AppRouterOutputs["products"]["list"][number];

interface Action {
  kind: "edit" | "status";
  product: Product;
}

interface ProductTableProps extends Pick<
  ComponentProps<typeof EntityStatus>,
  "copy" | "hasFilters" | "query"
> {
  products: Product[];
}

export function ProductTable({ products, ...status }: ProductTableProps) {
  const [action, setAction] = useState<Action>();
  const [open, setOpen] = useState(false);
  const focus = useRef<HTMLDivElement>(null);
  const archive = useSetProductArchived();
  const can = useRouteContext({ from: "/_auth", select: (ctx) => ctx.can });
  const canUpdate = can({ product: ["update"] });
  const canArchive = can({ product: ["archive"] });
  const hasActions = canUpdate || canArchive;
  const { query } = status;

  function show(kind: Action["kind"], product: Product) {
    setAction({ kind, product });
    setOpen(true);
  }

  return (
    <div className="min-w-0" ref={focus} tabIndex={-1}>
      {query.isPending || query.isError || products.length === 0 ? (
        <EntityStatus
          {...status}
          icon={Package}
          isEmpty={products.length === 0}
        />
      ) : (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            "bg-card overflow-hidden rounded-xl border transition-opacity",
            query.isPlaceholderData && "opacity-50"
          )}
          // Stale rows stay visible while the new filter loads; block pointer and keyboard on them.
          inert={query.isPlaceholderData}
        >
          <Table aria-label="Productos">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">
                  <span className="ml-2">Productos</span>
                </TableHead>
                {hasActions ? (
                  <TableHead className="w-12" scope="col">
                    <span className="sr-only">Acciones</span>
                  </TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                // The name link stretches over the row; the menu sits above it.
                <TableRow className="relative" key={product.id}>
                  <TableCell>
                    <div className="ml-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <Link
                        className={cn(
                          "font-medium wrap-break-word whitespace-normal after:absolute after:inset-0 hover:underline focus-visible:underline focus-visible:outline-none",
                          product.archived && "text-muted-foreground"
                        )}
                        params={{ productId: product.id }}
                        to="/products/$productId"
                      >
                        {product.name}
                      </Link>
                      {product.archived ? (
                        <Badge variant="secondary">Archivado</Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  {hasActions ? (
                    <TableCell className="text-right">
                      <RowActionsMenu
                        archived={!!product.archived}
                        name={product.name}
                        onChangeStatus={
                          canArchive ? () => show("status", product) : undefined
                        }
                        onEdit={
                          canUpdate ? () => show("edit", product) : undefined
                        }
                      />
                    </TableCell>
                  ) : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {action?.kind === "edit" ? (
        <ProductFormDialog
          finalFocus={focus}
          product={action.product}
          onOpenChange={setOpen}
          open={open}
        />
      ) : null}
      {action?.kind === "status" ? (
        <ChangeStatusDialog
          entity={action.product}
          finalFocus={focus}
          mutation={archive}
          noun="el producto"
          onOpenChange={setOpen}
          open={open}
        />
      ) : null}
    </div>
  );
}
