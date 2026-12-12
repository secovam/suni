import type { AppRouterOutputs } from "@suni/api/routers/index";
import { INGREDIENT_CATEGORY_LABELS } from "@suni/db/schema/ingredient-enums";
import type { ReactNode } from "react";

import {
  formatIngredientPrice,
  lowestPrice,
  supplierCount,
} from "./format-ingredient-price";
import { IngredientImage } from "./ingredient-image";

interface IngredientSummaryProps {
  ingredient: AppRouterOutputs["ingredients"]["get"];
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-muted-foreground text-xs font-medium">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

export function IngredientSummary({ ingredient }: IngredientSummaryProps) {
  const lowest = lowestPrice(ingredient.offers);

  const cheapest =
    lowest === null
      ? undefined
      : ingredient.offers.find(({ price }) => price === lowest);

  return (
    <section
      aria-label="Datos del ingrediente"
      className="bg-card flex items-center gap-4 rounded-xl border p-4 sm:gap-5 sm:p-5"
    >
      <IngredientImage
        alt={ingredient.imageUrl ? `Imagen de ${ingredient.name}` : ""}
        className="size-16 sm:size-24"
        src={ingredient.imageUrl}
      />
      <dl className="flex min-w-0 grow flex-col gap-x-12 gap-y-3 sm:flex-row">
        <Field label="Categoría">
          {INGREDIENT_CATEGORY_LABELS[ingredient.category]}
        </Field>
        <Field label="Mejor precio">
          {cheapest ? (
            <>
              <span className="block text-base font-semibold tabular-nums">
                {formatIngredientPrice({
                  price: lowest,
                  unit: ingredient.unit,
                })}
              </span>
              <span className="text-muted-foreground block truncate">
                {cheapest.supplier.name}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">Sin precio</span>
          )}
        </Field>
        <Field label="Proveedores activos">
          {supplierCount(ingredient.offers.length)}
        </Field>
      </dl>
    </section>
  );
}
