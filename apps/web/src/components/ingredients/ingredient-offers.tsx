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
import { cn } from "@suni/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  Archive,
  ArchiveRestore,
  MoreVertical,
  Pencil,
  Plus,
  Truck,
} from "lucide-react";
import { useRef, useState } from "react";

import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import {
  useListIngredientSuppliers,
  useSetIngredientSupplierArchived,
} from "@/hooks/use-ingredient-suppliers";

import { formatIngredientPrice, lowestPrice } from "./format-ingredient-price";
import { IngredientOfferDialog } from "./ingredient-offer-dialog";

type Ingredient = AppRouterOutputs["ingredients"]["get"];

type Offer = AppRouterOutputs["ingredientSuppliers"]["list"][number];

type Action =
  | { kind: "form"; unit: Ingredient["unit"]; offer?: Offer }
  | { kind: "status"; offer: Offer };

interface IngredientOffersProps {
  ingredient: Ingredient;
  /** Admin viewing a live ingredient; the API rejects changes on archived ones. */
  canManage: boolean;
}

function isLive(offer: Offer) {
  return !offer.archived && !offer.supplier.archived;
}

function OfferStatus({ offer, isBest }: { offer: Offer; isBest: boolean }) {
  if (offer.supplier.archived) {
    return <Badge variant="secondary">Proveedor archivado</Badge>;
  }

  if (offer.archived) {
    return <Badge variant="secondary">Archivada</Badge>;
  }

  return isBest ? <Badge>Mejor precio</Badge> : null;
}

function OfferActions({
  offer,
  onEdit,
  onChangeStatus,
}: {
  offer: Offer;
  onEdit: () => void;
  onChangeStatus: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button className="shrink-0" size="icon-sm" variant="ghost" />}
      >
        <span className="sr-only">Acciones de {offer.supplier.name}</span>
        <MoreVertical aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-max">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
          {offer.supplier.archived ? (
            <DropdownMenuItem disabled>
              Desarchiva primero el proveedor
            </DropdownMenuItem>
          ) : (
            <>
              {offer.archived ? null : (
                <DropdownMenuItem onClick={onEdit}>
                  <Pencil aria-hidden className="mr-2 size-4" />
                  Editar precio
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={onChangeStatus}>
                {offer.archived ? (
                  <ArchiveRestore aria-hidden className="mr-2 size-4" />
                ) : (
                  <Archive aria-hidden className="mr-2 size-4" />
                )}
                {offer.archived ? "Desarchivar" : "Archivar"}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Live offers first, cheapest first; offers without a price go last in their group.
function byLiveThenPrice(a: Offer, b: Offer) {
  if (isLive(a) !== isLive(b)) {
    return isLive(a) ? -1 : 1;
  }

  if (a.price === null || b.price === null) {
    return Number(a.price === null) - Number(b.price === null);
  }

  const left = BigInt(a.price.replace(".", ""));
  const right = BigInt(b.price.replace(".", ""));

  if (left !== right) {
    return left < right ? -1 : 1;
  }

  return 0;
}

function OffersList({
  offers,
  unit,
  canManage,
  onEdit,
  onChangeStatus,
}: {
  offers: Offer[];
  unit: Ingredient["unit"];
  canManage: boolean;
  onEdit: (offer: Offer) => void;
  onChangeStatus: (offer: Offer) => void;
}) {
  const best = lowestPrice(offers.filter(isLive));

  return (
    <ul
      aria-label="Proveedores del ingrediente"
      className="-mx-5 -mb-5 divide-y border-t"
    >
      {offers.toSorted(byLiveThenPrice).map((offer) => (
        <li
          className={cn(
            "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-5 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]",
            !isLive(offer) && "text-muted-foreground"
          )}
          key={offer.id}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              className={cn(
                "min-w-0 truncate font-medium hover:underline",
                isLive(offer) && "text-primary"
              )}
              params={{ supplierId: offer.supplierId }}
              to="/suppliers/$supplierId"
            >
              {offer.supplier.name}
            </Link>
            <OfferStatus
              isBest={
                isLive(offer) && offer.price !== null && offer.price === best
              }
              offer={offer}
            />
          </div>
          <span
            className={cn(
              "row-start-2 text-sm tabular-nums sm:col-start-2 sm:row-start-1 sm:text-right",
              isLive(offer) && "text-foreground font-medium"
            )}
          >
            {formatIngredientPrice({ price: offer.price, unit })}
          </span>
          {canManage ? (
            <div className="col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1">
              <OfferActions
                offer={offer}
                onChangeStatus={() => onChangeStatus(offer)}
                onEdit={() => onEdit(offer)}
              />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function IngredientOffers({
  ingredient,
  canManage,
}: IngredientOffersProps) {
  const query = useListIngredientSuppliers({
    status: "all",
    ingredientId: ingredient.id,
  });

  const archive = useSetIngredientSupplierArchived();
  const [action, setAction] = useState<Action>();
  const [open, setOpen] = useState(false);
  const focus = useRef<HTMLElement>(null);
  const offers = query.data ?? [];
  const takenSupplierIds = new Set(offers.map(({ supplierId }) => supplierId));

  function show(next: Action) {
    setAction(next);
    setOpen(true);
  }

  return (
    <section
      aria-labelledby="ingredient-offers-heading"
      className="bg-card min-w-0 space-y-4 rounded-xl border p-5"
      ref={focus}
      tabIndex={-1}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className="text-base font-semibold"
            id="ingredient-offers-heading"
          >
            Proveedores
          </h2>
          <p className="text-muted-foreground text-sm">
            Quién vende este ingrediente y a qué precio
          </p>
        </div>
        {canManage && query.isSuccess ? (
          <Button
            onClick={() => show({ kind: "form", unit: ingredient.unit })}
            size="sm"
            type="button"
          >
            <Plus aria-hidden />
            Agregar proveedor
          </Button>
        ) : null}
      </div>
      {query.isPending ? (
        <output className="text-muted-foreground block text-sm">
          Cargando proveedores…
        </output>
      ) : null}
      {query.isError ? (
        <div className="flex items-center gap-3">
          <p className="text-destructive text-sm" role="alert">
            No se pudieron cargar los proveedores.
          </p>
          <Button
            onClick={() => query.refetch()}
            type="button"
            variant="outline"
          >
            Reintentar
          </Button>
        </div>
      ) : null}
      {query.isSuccess && offers.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center text-sm">
          <Truck aria-hidden className="size-6" />
          <p className="text-foreground font-medium">
            Este ingrediente aún no tiene proveedores
          </p>
          <p>
            {canManage
              ? "Agrega el primero para poder comprarlo."
              : "Los proveedores aparecerán aquí."}
          </p>
        </div>
      ) : null}
      {offers.length > 0 ? (
        <OffersList
          canManage={canManage}
          offers={offers}
          onChangeStatus={(offer) => show({ kind: "status", offer })}
          onEdit={(offer) =>
            show({ kind: "form", unit: ingredient.unit, offer })
          }
          unit={ingredient.unit}
        />
      ) : null}
      {canManage && action?.kind === "form" ? (
        <IngredientOfferDialog
          finalFocus={focus}
          ingredient={{ id: ingredient.id, unit: action.unit }}
          offer={action.offer}
          onOpenChange={setOpen}
          open={open}
          takenSupplierIds={takenSupplierIds}
        />
      ) : null}
      {canManage && action?.kind === "status" ? (
        <ChangeStatusDialog
          entity={{
            id: action.offer.id,
            name: action.offer.supplier.name,
            archived: action.offer.archived,
          }}
          finalFocus={focus}
          mutation={archive}
          noun="la oferta del proveedor"
          onOpenChange={setOpen}
          open={open}
        />
      ) : null}
    </section>
  );
}
