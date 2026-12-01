import type { AppRouterOutputs } from "@suni/api/routers/index";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";
import { Link } from "@tanstack/react-router";
import { Archive, ArchiveRestore, Pencil, Plus, Truck } from "lucide-react";
import { useRef, useState } from "react";

import { ChangeStatusDialog } from "@/components/customers/shared/change-status-dialog";
import {
  useListIngredientSuppliers,
  useSetIngredientSupplierArchived,
} from "@/hooks/use-ingredient-suppliers";

import { formatIngredientPrice } from "./format-ingredient-price";
import { IngredientOfferDialog } from "./ingredient-offer-dialog";

type Ingredient = AppRouterOutputs["ingredients"]["get"];

type Offer = AppRouterOutputs["ingredientSuppliers"]["list"][number];

interface Action {
  kind: "form" | "status";
  offer?: Offer;
}

interface IngredientOffersProps {
  ingredient: Ingredient;
  /** Admin viewing a live ingredient; the API rejects changes on archived ones. */
  canManage: boolean;
}

function OfferStatus({ offer }: { offer: Offer }) {
  if (offer.supplier.archived) {
    return <Badge variant="secondary">Proveedor archivado</Badge>;
  }

  return offer.archived ? (
    <Badge variant="secondary">Archivada</Badge>
  ) : (
    <Badge variant="outline">Activa</Badge>
  );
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
  if (offer.supplier.archived) {
    return (
      <span className="text-muted-foreground text-xs">
        Desarchiva primero el proveedor
      </span>
    );
  }

  return (
    <div className="flex justify-end gap-1">
      {offer.archived ? null : (
        <Button onClick={onEdit} size="sm" type="button" variant="ghost">
          <Pencil aria-hidden />
          Editar precio
          <span className="sr-only"> de {offer.supplier.name}</span>
        </Button>
      )}
      <Button onClick={onChangeStatus} size="sm" type="button" variant="ghost">
        {offer.archived ? (
          <ArchiveRestore aria-hidden />
        ) : (
          <Archive aria-hidden />
        )}
        {offer.archived ? "Desarchivar" : "Archivar"}
        <span className="sr-only"> oferta de {offer.supplier.name}</span>
      </Button>
    </div>
  );
}

function OffersTable({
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
  return (
    <Table aria-label="Proveedores del ingrediente" className="min-w-[32rem]">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Proveedor</TableHead>
          <TableHead scope="col">Precio</TableHead>
          <TableHead scope="col">Estado</TableHead>
          {canManage ? (
            <TableHead scope="col">
              <span className="sr-only">Acciones</span>
            </TableHead>
          ) : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {offers.map((offer) => (
          <TableRow key={offer.id}>
            <TableCell>
              <Link
                className="text-primary font-medium hover:underline"
                params={{ supplierId: offer.supplierId }}
                to="/suppliers/$supplierId"
              >
                {offer.supplier.name}
              </Link>
            </TableCell>
            <TableCell>
              <span className="tabular-nums">
                {formatIngredientPrice({ price: offer.price, unit })}
              </span>
            </TableCell>
            <TableCell>
              <OfferStatus offer={offer} />
            </TableCell>
            {canManage ? (
              <TableCell>
                <OfferActions
                  offer={offer}
                  onChangeStatus={() => onChangeStatus(offer)}
                  onEdit={() => onEdit(offer)}
                />
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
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
        <h2 className="text-base font-semibold" id="ingredient-offers-heading">
          Proveedores
        </h2>
        {canManage && query.isSuccess ? (
          <Button
            onClick={() => show({ kind: "form" })}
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
        <OffersTable
          canManage={canManage}
          offers={offers}
          onChangeStatus={(offer) => show({ kind: "status", offer })}
          onEdit={(offer) => show({ kind: "form", offer })}
          unit={ingredient.unit}
        />
      ) : null}
      {canManage && action?.kind === "form" ? (
        <IngredientOfferDialog
          finalFocus={focus}
          ingredient={ingredient}
          offer={action.offer}
          onOpenChange={setOpen}
          open={open}
          takenSupplierIds={takenSupplierIds}
        />
      ) : null}
      {canManage && action?.kind === "status" && action.offer ? (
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
