import type { AppRouterOutputs } from "@suni/api/routers/index";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@suni/ui/components/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";
import { cn } from "@suni/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import { Package, MoreVertical, Pencil } from "lucide-react";
import { useRef, useState } from "react";
import type { ComponentProps } from "react";

import { ArchiveMenuItem } from "@/components/shared/archive-menu-item";
import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import { EntityStatus } from "@/components/shared/entity-grid";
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

function RowActions({
  product,
  onEdit,
  onChangeStatus,
}: {
  product: Product;
  onEdit: () => void;
  onChangeStatus: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button className="relative z-10" size="icon-sm" variant="ghost" />
        }
      >
        <span className="sr-only">Acciones de {product.name}</span>
        <MoreVertical aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
          {product.archived ? null : (
            <DropdownMenuItem onClick={onEdit}>
              <Pencil aria-hidden className="mr-2 size-4" />
              Editar
            </DropdownMenuItem>
          )}
          <ArchiveMenuItem
            isOwnArchived={!!product.archived}
            onClick={onChangeStatus}
          />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ProductTable({ products, ...status }: ProductTableProps) {
  const [action, setAction] = useState<Action>();
  const [open, setOpen] = useState(false);
  const focus = useRef<HTMLDivElement>(null);
  const archive = useSetProductArchived();
  const { query } = status;

  function show(kind: Action["kind"], product: Product) {
    setAction({ kind, product });
    setOpen(true);
  }

  if (query.isPending || query.isError || products.length === 0) {
    return (
      <EntityStatus
        {...status}
        icon={Package}
        isEmpty={products.length === 0}
      />
    );
  }

  return (
    <div className="min-w-0" ref={focus} tabIndex={-1}>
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
              <TableHead className="w-12" scope="col">
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              // The name link stretches over the row; the menu sits above it.
              <TableRow className="relative" key={product.id}>
                <TableCell>
                  <div className="ml-2 flex items-center gap-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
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
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <RowActions
                    product={product}
                    onChangeStatus={() => show("status", product)}
                    onEdit={() => show("edit", product)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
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
