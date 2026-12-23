import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { Button } from "@suni/ui/components/button";
import { Skeleton } from "@suni/ui/components/skeleton";
import { useState } from "react";

import { useIngredientPriceHistory } from "@/hooks/use-ingredient-price-history";

import { PriceEvolutionChart } from "./price-evolution-chart";
import type {
  EvolutionFilters,
  EvolutionProduct,
  EvolutionProvider,
} from "./price-evolution-data";
import {
  groupPriceHistory,
  presentationPricePerUnit,
} from "./price-history-series";
import { SupplierPriceChartExample } from "./supplier-price-chart-example";

type Ingredient = AppRouterOutputs["ingredients"]["get"];

type History = AppRouterOutputs["ingredients"]["priceHistory"];

const contentFormat = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 3,
});

function chartProviders(ingredient: Ingredient, history: History) {
  const providers = new Map<string, EvolutionProvider>();

  const presentations = new Map(
    ingredient.presentations.map((item) => [item.id, item])
  );

  for (const group of groupPriceHistory(history.entries)) {
    const [entry] = group.entries;
    const presentation = presentations.get(entry.presentationId);

    if (!presentation) {
      continue;
    }

    const id = entry.offerId ?? "unassigned";
    const label = entry.supplierName ?? "Sin proveedor asignado";
    let provider = providers.get(id);

    if (!provider) {
      provider = {
        id,
        label,
        archived: Boolean(entry.offerArchived || entry.supplierArchived),
        unassigned: entry.offerId === null,
        presentations: {},
      };
      providers.set(id, provider);
    }

    provider.presentations[presentation.id] = {
      id: group.id,
      label,
      shortLabel: label,
      archived: group.archived,
      points: group.entries.flatMap((point) =>
        point.content !== null &&
        Number(point.content) === Number(presentation.content)
          ? [
              {
                time: new Date(point.changedAt).getTime(),
                price: presentationPricePerUnit(point),
              },
            ]
          : []
      ),
    };
  }

  return [...providers.values()];
}

export function IngredientPriceHistory({
  ingredient,
}: {
  ingredient: Ingredient;
}) {
  const history = useIngredientPriceHistory(ingredient.id);
  const [filters, setFilters] = useState<EvolutionFilters>({});

  if (history.isPending) {
    return (
      <div aria-busy="true">
        <output className="sr-only">Cargando historial de precios</output>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (history.isError) {
    return (
      <div className="flex items-center gap-3">
        <p className="text-destructive text-sm" role="alert">
          No se pudo cargar el historial de precios.
        </p>
        <Button onClick={() => history.refetch()} variant="outline">
          Reintentar
        </Button>
      </div>
    );
  }

  const product: EvolutionProduct = {
    id: ingredient.id,
    label: ingredient.name,
    unit: DISPLAY_UNITS[ingredient.unit],
    presentations: ingredient.presentations.map((item) => ({
      id: item.id,
      archived: Boolean(item.archived),
      label: `${contentFormat.format(Number(item.content))} ${DISPLAY_UNITS[ingredient.unit]}`,
      quantity: Number(item.content),
    })),
  };

  return (
    <section
      aria-label="Historial de precios"
      className="flex min-w-0 flex-col gap-4"
    >
      <PriceEvolutionChart
        activeFilters={filters}
        onFiltersChange={setFilters}
        product={product}
        providers={chartProviders(ingredient, history.data)}
      />
      {history.data.entries.length === 0 ? (
        <details className="bg-card rounded-xl border p-4">
          <summary className="mb-3 cursor-pointer text-sm">
            Ver ejemplo con datos simulados
          </summary>
          <SupplierPriceChartExample />
        </details>
      ) : null}
    </section>
  );
}
