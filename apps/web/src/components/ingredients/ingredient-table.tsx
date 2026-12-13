import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  INGREDIENT_CATEGORY_LABELS,
  INGREDIENT_UNIT_LABELS,
} from "@suni/db/schema/ingredient-enums";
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
import { Link, useRouteContext } from "@tanstack/react-router";
import { FlaskConical, MoreVertical, Pencil } from "lucide-react";
import { useRef, useState } from "react";
import type { ComponentProps } from "react";

import { ArchiveMenuItem } from "@/components/shared/archive-menu-item";
import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import { EntityStatus } from "@/components/shared/entity-grid";
import { useSetIngredientArchived } from "@/hooks/use-ingredients";
import { authClient } from "@/lib/auth-client";

import {
  formatIngredientPrice,
  lowestPrice,
  supplierCount,
} from "./format-ingredient-price";
import { IngredientFormDialog } from "./ingredient-form-dialog";
import { IngredientImage } from "./ingredient-image";

type Ingredient = AppRouterOutputs["ingredients"]["list"][number];

interface Action {
  kind: "edit" | "status";
  ingredient: Ingredient;
}

interface IngredientTableProps extends Pick<
  ComponentProps<typeof EntityStatus>,
  "copy" | "hasFilters" | "query"
> {
  ingredients: Ingredient[];
}

function RowActions({
  ingredient,
  onEdit,
  onChangeStatus,
}: {
  ingredient: Ingredient;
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
        <span className="sr-only">Acciones de {ingredient.name}</span>
        <MoreVertical aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
          {ingredient.archived ? null : (
            <DropdownMenuItem onClick={onEdit}>
              <Pencil aria-hidden className="mr-2 size-4" />
              Editar
            </DropdownMenuItem>
          )}
          <ArchiveMenuItem
            isOwnArchived={!!ingredient.archived}
            onClick={onChangeStatus}
          />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PriceCell({ ingredient }: { ingredient: Ingredient }) {
  const lowest = lowestPrice(ingredient.offers);

  if (!lowest) {
    return <span className="text-muted-foreground">Sin precio</span>;
  }

  return (
    <span className="font-medium tabular-nums">
      {formatIngredientPrice({ price: lowest, unit: ingredient.unit })}
    </span>
  );
}

export function IngredientTable({
  ingredients,
  ...status
}: IngredientTableProps) {
  const [action, setAction] = useState<Action>();
  const [open, setOpen] = useState(false);
  const focus = useRef<HTMLDivElement>(null);
  const archive = useSetIngredientArchived();
  const role = useRouteContext({ from: "/_auth", select: (ctx) => ctx.role });

  const canManage = authClient.admin.checkRolePermission({
    role,
    permissions: { ingredient: ["update", "archive"] },
  });

  const { query } = status;

  function show(kind: Action["kind"], ingredient: Ingredient) {
    setAction({ kind, ingredient });
    setOpen(true);
  }

  return (
    <div className="min-w-0" ref={focus} tabIndex={-1}>
      {query.isPending || query.isError || ingredients.length === 0 ? (
        <EntityStatus
          {...status}
          icon={FlaskConical}
          isEmpty={ingredients.length === 0}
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
          <Table aria-label="Ingredientes">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">
                  <span className="ml-2">Ingrediente</span>
                </TableHead>
                <TableHead className="hidden md:table-cell" scope="col">
                  Unidad
                </TableHead>
                <TableHead className="hidden sm:table-cell" scope="col">
                  Proveedores
                </TableHead>
                <TableHead className="text-right" scope="col">
                  Mejor precio
                </TableHead>
                {canManage ? (
                  <TableHead className="w-12" scope="col">
                    <span className="sr-only">Acciones</span>
                  </TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {ingredients.map((ingredient) => (
                // The name link stretches over the row; the menu sits above it.
                <TableRow className="relative" key={ingredient.id}>
                  <TableCell>
                    <div className="ml-2 flex items-center gap-3">
                      <IngredientImage
                        alt=""
                        className="size-10"
                        src={ingredient.imageUrl}
                      />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <Link
                            className={cn(
                              "font-medium wrap-break-word whitespace-normal after:absolute after:inset-0 hover:underline focus-visible:underline focus-visible:outline-none",
                              ingredient.archived && "text-muted-foreground"
                            )}
                            params={{ ingredientId: ingredient.id }}
                            to="/ingredients/$ingredientId"
                          >
                            {ingredient.name}
                          </Link>
                          {ingredient.archived ? (
                            <Badge variant="secondary">Archivado</Badge>
                          ) : null}
                        </div>
                        <span className="text-muted-foreground text-xs">
                          {INGREDIENT_CATEGORY_LABELS[ingredient.category]}
                        </span>
                        <span className="text-muted-foreground text-xs sm:hidden">
                          {supplierCount(ingredient.offers.length)}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-muted-foreground">
                      {INGREDIENT_UNIT_LABELS[ingredient.unit]}
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <span className="text-muted-foreground">
                      {supplierCount(ingredient.offers.length)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <PriceCell ingredient={ingredient} />
                  </TableCell>
                  {canManage ? (
                    <TableCell className="text-right">
                      <RowActions
                        ingredient={ingredient}
                        onChangeStatus={() => show("status", ingredient)}
                        onEdit={() => show("edit", ingredient)}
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
        <IngredientFormDialog
          finalFocus={focus}
          ingredient={action.ingredient}
          onOpenChange={setOpen}
          open={open}
        />
      ) : null}
      {action?.kind === "status" ? (
        <ChangeStatusDialog
          entity={action.ingredient}
          finalFocus={focus}
          mutation={archive}
          noun="al ingrediente"
          onOpenChange={setOpen}
          open={open}
        />
      ) : null}
    </div>
  );
}
