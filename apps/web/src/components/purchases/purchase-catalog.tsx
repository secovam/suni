import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { purchaseLineKey } from "@suni/db/validation/purchase-orders";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import { Input } from "@suni/ui/components/input";
import { Label } from "@suni/ui/components/label";
import { ReactSelect } from "@suni/ui/components/react-select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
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

import { PurchasePresentationSelect } from "./purchase-presentation-select";

type Offer = AppRouterOutputs["ingredientSuppliers"]["list"][number];

interface PurchaseOfferCardProps {
  offer: Offer;
  selected: ReadonlySet<string>;
  disabled: boolean;
  onAdd: (presentationId: string | null) => void;
}

function PurchaseOfferCard({
  offer,
  selected,
  disabled,
  onAdd,
}: PurchaseOfferCardProps) {
  const { ingredient, supplier } = offer;
  const [choice, setChoice] = useState("");

  const presentation = ingredient.presentations.find(({ id }) => id === choice);
  const presentationId = presentation?.id ?? null;

  const alreadyAdded = selected.has(
    purchaseLineKey({ offerId: offer.id, presentationId })
  );

  const unit = presentation ? "piece" : ingredient.unit;

  return (
    <article className="bg-card hover:border-primary/30 flex h-full flex-col overflow-hidden rounded-xl border transition-colors">
      <IngredientImage
        alt=""
        className="h-28 w-full rounded-none"
        src={ingredient.imageUrl}
      />
      <div className="flex grow flex-col gap-2 p-3">
        <div>
          <h3 className="text-primary line-clamp-2 font-semibold wrap-break-word">
            {ingredient.name}
          </h3>
          <p className="text-muted-foreground text-sm break-words">
            {supplier.name}
          </p>
        </div>
        {ingredient.presentations.length > 0 ? (
          <PurchasePresentationSelect
            supply={offer}
            value={presentationId ?? ""}
            selected={selected}
            disabled={disabled}
            onChange={setChoice}
          />
        ) : null}
        <div className="mt-auto flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold tabular-nums">
            {formatIngredientPrice({
              price: presentation?.price ?? offer.price,
              unit,
            })}
          </span>
          <Badge variant="secondary">{DISPLAY_UNITS[unit]}</Badge>
        </div>
        <Button
          aria-label={
            alreadyAdded
              ? `${ingredient.name} de ${supplier.name} en la orden`
              : `Agregar ${ingredient.name} de ${supplier.name} a la orden`
          }
          disabled={alreadyAdded || disabled}
          onClick={() => onAdd(presentationId)}
          size="sm"
          type="button"
          variant={alreadyAdded ? "secondary" : "outline"}
        >
          {alreadyAdded ? <Check aria-hidden /> : <Plus aria-hidden />}
          {alreadyAdded ? "En la orden" : "Agregar a la orden"}
        </Button>
      </div>
    </article>
  );
}

interface PurchaseCatalogProps {
  query: UseQueryResult<Offer[], unknown>;
  selected: ReadonlySet<string>;
  disabled: boolean;
  onAdd: (offer: Offer, presentationId: string | null) => void;
}

function PurchaseCatalog({
  query,
  selected,
  disabled,
  onAdd,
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

  const filtered = matchingName(
    offers.map((offer) => ({ ...offer, name: offer.ingredient.name })),
    name
  ).filter((offer) => supplierId === "" || offer.supplierId === supplierId);

  return (
    <section
      aria-labelledby="purchase-catalog-heading"
      className="min-w-0 space-y-3"
    >
      <h2 className="text-base font-semibold" id="purchase-catalog-heading">
        Ingredientes disponibles
      </h2>
      <div className="bg-card grid gap-3 rounded-xl border p-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="purchase-catalog-name">Nombre de la sustancia</Label>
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
            value={
              supplierOptions.find(({ value }) => value === supplierId) ?? null
            }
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
      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {filtered.map((offer) => (
          <PurchaseOfferCard
            disabled={disabled}
            key={offer.id}
            offer={offer}
            onAdd={(presentationId) => onAdd(offer, presentationId)}
            selected={selected}
          />
        ))}
      </div>
    </section>
  );
}

export function PurchaseCatalogSheet({
  saving,
  ...catalog
}: PurchaseCatalogProps & { saving: boolean }) {
  return (
    <Sheet>
      <SheetTrigger
        render={<Button disabled={saving} size="sm" type="button" />}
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
      </SheetContent>
    </Sheet>
  );
}
