import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { Badge } from "@suni/ui/components/badge";
import { Link } from "@tanstack/react-router";
import { FlaskConical } from "lucide-react";

import { formatIngredientPrice } from "@/components/ingredients/format-ingredient-price";
import { IngredientImage } from "@/components/ingredients/ingredient-image";
import { EntityGrid } from "@/components/shared/entity-grid";
import { byName } from "@/components/shared/filters";
import { useListIngredientSuppliers } from "@/hooks/use-ingredient-suppliers";

type Offer = AppRouterOutputs["ingredientSuppliers"]["list"][number];

const LIST_COPY = {
  loading: "Cargando ingredientes",
  error: "No se pudieron cargar los ingredientes del proveedor",
  notFound: "No se encontraron ingredientes",
  empty: "Este proveedor aún no tiene ingredientes",
  emptyHint: "Los ingredientes asociados aparecerán aquí",
};

function archivedLabel(offer: Offer) {
  if (offer.ingredient.archived) {
    return "Ingrediente archivado";
  }

  if (offer.archived) {
    return "Oferta archivada";
  }

  return null;
}

function SupplierOfferCard({ offer }: { offer: Offer }) {
  const { ingredient } = offer;
  const archived = archivedLabel(offer);

  return (
    <article className="bg-card hover:border-primary/30 relative flex h-full overflow-hidden rounded-xl border transition-colors">
      <div className="bg-muted w-24 shrink-0 overflow-hidden">
        <IngredientImage
          alt=""
          className="size-full rounded-none border-0"
          src={ingredient.imageUrl}
        />
      </div>
      <div className="min-w-0 grow space-y-1 px-3 py-2.5">
        <h3 className="text-primary line-clamp-2 font-semibold wrap-break-word">
          <Link
            className="after:absolute after:inset-0 hover:underline focus-visible:underline focus-visible:outline-none"
            params={{ ingredientId: ingredient.id }}
            to="/ingredients/$ingredientId"
          >
            {ingredient.name}
          </Link>
        </h3>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-sm font-semibold tabular-nums">
            {formatIngredientPrice({
              price: offer.price,
              unit: ingredient.unit,
            })}
          </p>
          {offer.price === null ? (
            <Badge variant="secondary">{DISPLAY_UNITS[ingredient.unit]}</Badge>
          ) : null}
          {archived ? <Badge variant="secondary">{archived}</Badge> : null}
        </div>
      </div>
    </article>
  );
}

export function SupplierIngredients({ supplierId }: { supplierId: string }) {
  const query = useListIngredientSuppliers({ status: "all", supplierId });

  const offers = (query.data ?? []).toSorted((left, right) =>
    byName(left.ingredient, right.ingredient)
  );

  return (
    <EntityGrid
      copy={LIST_COPY}
      hasFilters={false}
      icon={FlaskConical}
      isEmpty={offers.length === 0}
      query={query}
    >
      {offers.map((offer) => (
        <SupplierOfferCard key={offer.id} offer={offer} />
      ))}
    </EntityGrid>
  );
}
