import type { AppRouterOutputs } from "@suni/api/routers/index";
import { Button } from "@suni/ui/components/button";
import { Input } from "@suni/ui/components/input";
import { Label } from "@suni/ui/components/label";
import { ReactSelect } from "@suni/ui/components/react-select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@suni/ui/components/sheet";
import type { UseQueryResult } from "@tanstack/react-query";
import { Check, Plus, X } from "lucide-react";
import { useState } from "react";

import { formatIngredientPrice } from "@/components/ingredients/format-ingredient-price";
import { IngredientImage } from "@/components/ingredients/ingredient-image";
import { matchingName } from "@/components/shared/filters";

import { purchaseItemCount } from "./purchase-display";
import { PurchasePresentationSelect } from "./purchase-presentation-select";

type Offer = AppRouterOutputs["ingredientSuppliers"]["list"][number];

interface PurchaseOfferRowProps {
  offer: Offer;
  selectedPresentation: string | undefined;
  /** Supplier of another line that already orders this ingredient. */
  takenFrom: string | undefined;
  disabled: boolean;
  onAdd: (presentationId: string) => void;
  onRemove: () => void;
}

function PurchaseOfferRow({
  offer,
  selectedPresentation,
  takenFrom,
  disabled,
  onAdd,
  onRemove,
}: PurchaseOfferRowProps) {
  const { ingredient, supplier } = offer;
  const [choice, setChoice] = useState("");
  const selected = selectedPresentation !== undefined;

  const showPresentation =
    !selected && takenFrom === undefined && ingredient.presentations.length > 0;

  const presentation = ingredient.presentations.find(
    ({ id }) => id === (selectedPresentation ?? choice)
  );

  const takenId = `purchase-offer-taken-${offer.id}`;

  return (
    <li
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-lg px-2 py-3 transition-colors sm:grid-cols-[minmax(0,1fr)_minmax(10rem,13rem)_minmax(0,1fr)] ${selected ? "bg-primary/5" : ""}`}
    >
      <div
        className={`flex min-w-0 items-center gap-3 ${showPresentation ? "" : "sm:col-span-2"}`}
      >
        <IngredientImage
          alt=""
          className="size-11 rounded-md"
          src={ingredient.imageUrl}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{ingredient.name}</p>
          <p className="text-muted-foreground truncate text-sm">
            {supplier.name}
          </p>
          <p className="mt-0.5 text-xs font-medium tabular-nums">
            {formatIngredientPrice({
              price: presentation?.price ?? offer.price,
              unit: presentation ? "piece" : ingredient.unit,
            })}
          </p>
          {takenFrom === undefined ? null : (
            <p className="text-muted-foreground mt-1 text-xs" id={takenId}>
              En la orden con {takenFrom}
            </p>
          )}
        </div>
      </div>
      {showPresentation ? (
        <div className="col-span-2 col-start-1 row-start-2 w-full max-w-52 min-w-0 justify-self-center sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <PurchasePresentationSelect
            supply={offer}
            value={presentation?.id ?? ""}
            disabled={disabled}
            onChange={setChoice}
          />
        </div>
      ) : null}
      <Button
        aria-label={`${selected ? "Quitar" : "Agregar"} ${ingredient.name} de ${supplier.name}`}
        aria-describedby={takenFrom === undefined ? undefined : takenId}
        aria-pressed={selected}
        className="col-start-2 row-start-1 justify-self-end sm:col-start-3"
        disabled={!selected && (disabled || takenFrom !== undefined)}
        onClick={() => (selected ? onRemove() : onAdd(presentation?.id ?? ""))}
        size="sm"
        type="button"
        variant={selected ? "secondary" : "outline"}
      >
        {selected ? <Check aria-hidden /> : <Plus aria-hidden />}
        {selected ? "Agregado" : "Agregar"}
      </Button>
    </li>
  );
}

interface PurchaseCatalogProps {
  query: UseQueryResult<Offer[], unknown>;
  selected: ReadonlyMap<string, string>;
  /** Ingredient ids in the order, mapped to the supplier of their line. */
  taken: ReadonlyMap<string, string>;
  disabled: boolean;
  onAdd: (offer: Offer, presentationId: string) => void;
  onRemove: (offer: Offer) => void;
}

function PurchaseCatalog({
  query,
  selected,
  taken,
  disabled,
  onAdd,
  onRemove,
}: PurchaseCatalogProps) {
  const offers = query.data ?? [];
  const [name, setName] = useState("");
  const [supplierId, setSupplierId] = useState("");

  const supplierOptions = [
    ...new Map(
      offers.map(({ supplier }) => [
        supplier.id,
        { value: supplier.id, label: supplier.name },
      ])
    ).values(),
  ].toSorted((left, right) => left.label.localeCompare(right.label, "es"));

  const selectedSupplier =
    supplierOptions.find(({ value }) => value === supplierId) ?? null;

  const effectiveSupplierId = selectedSupplier?.value ?? "";

  const filtered = matchingName(
    offers.map((offer) => ({ ...offer, name: offer.ingredient.name })),
    name
  ).filter(
    (offer) =>
      effectiveSupplierId === "" || offer.supplierId === effectiveSupplierId
  );

  return (
    <section
      aria-label="Ingredientes disponibles"
      className="min-w-0 space-y-3 pt-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="purchase-catalog-name">Ingrediente</Label>
          <Input
            id="purchase-catalog-name"
            onChange={(event) => setName(event.target.value)}
            placeholder="Buscar ingrediente"
            type="search"
            value={name}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="purchase-catalog-supplier">Proveedor</Label>
          <ReactSelect
            inputId="purchase-catalog-supplier"
            isClearable
            noOptionsMessage={() => "No se encontraron proveedores"}
            onChange={(option) => setSupplierId(option?.value ?? "")}
            options={supplierOptions}
            placeholder="Todos los proveedores"
            value={selectedSupplier}
          />
        </div>
      </div>
      {query.isPending ? (
        <output className="text-muted-foreground text-sm">
          Cargando ingredientes…
        </output>
      ) : null}
      {query.isError ? (
        <div className="flex items-center gap-3">
          <p className="text-destructive text-sm" role="alert">
            No se pudo cargar el catálogo.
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
      {!query.isPending && !query.isError && filtered.length === 0 ? (
        <p className="text-muted-foreground rounded-xl border border-dashed p-5 text-sm">
          {offers.length === 0
            ? "No hay ingredientes con proveedores activos."
            : "No se encontraron ingredientes con estos filtros."}
        </p>
      ) : null}
      <ul className="space-y-1">
        {filtered.map((offer) => (
          <PurchaseOfferRow
            disabled={disabled}
            key={offer.id}
            offer={offer}
            onAdd={(id) => onAdd(offer, id)}
            onRemove={() => onRemove(offer)}
            selectedPresentation={selected.get(offer.id)}
            takenFrom={
              selected.has(offer.id) ? undefined : taken.get(offer.ingredientId)
            }
          />
        ))}
      </ul>
    </section>
  );
}

interface PurchaseCatalogSheetProps extends PurchaseCatalogProps {
  saving: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PurchaseCatalogSheet({
  saving,
  open,
  onOpenChange,
  ...catalog
}: PurchaseCatalogSheetProps) {
  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetTrigger
        render={
          <Button disabled={saving} size="sm" type="button" variant="outline" />
        }
      >
        <Plus aria-hidden /> Agregar ingredientes
      </SheetTrigger>
      <SheetContent
        className="data-[side=right]:w-full data-[side=right]:sm:max-w-2xl"
        showCloseButton={false}
      >
        <div className="border-b">
          <SheetHeader>
            <SheetTitle>Agregar ingredientes</SheetTitle>
            <SheetDescription>
              Busca ingredientes y selecciónalos para la orden.
            </SheetDescription>
            <SheetClose
              render={
                <Button
                  aria-label="Cerrar catálogo"
                  className="absolute top-3 right-3"
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                />
              }
            >
              <X aria-hidden />
            </SheetClose>
          </SheetHeader>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          <PurchaseCatalog {...catalog} />
        </div>
        <div className="border-t">
          <SheetFooter className="flex-row items-center justify-between">
            <output
              aria-live="polite"
              className="text-muted-foreground text-sm"
            >
              {purchaseItemCount(catalog.selected.size)} en la orden
            </output>
            <SheetClose render={<Button type="button" />}>Listo</SheetClose>
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  );
}
