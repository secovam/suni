import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { Badge } from "@suni/ui/components/badge";
import { Link } from "@tanstack/react-router";
import { FlaskConical } from "lucide-react";

import { EntityGrid } from "@/components/customers/shared/entity-grid";
import { byName } from "@/components/customers/shared/filters";
import { formatIngredientPrice } from "@/components/ingredients/format-ingredient-price";
import { useListIngredientSuppliers } from "@/hooks/use-ingredient-suppliers";

type Offer = AppRouterOutputs["ingredientSuppliers"]["list"][number];

const PLACEHOLDER_IMAGE = "/placeholder.webp";

const LIST_COPY = {
  loading: "Cargando ingredientes",
  error: "No se pudieron cargar los ingredientes del proveedor",
  notFound: "No se encontraron ingredientes",
  empty: "Este proveedor aún no tiene ingredientes",
  emptyHint: "Los ingredientes asociados aparecerán aquí",
};

function SupplierOfferCard({ offer }: { offer: Offer }) {
  const { ingredient } = offer;
  const archived = !!offer.archived || !!ingredient.archived;

  return (
    <article className="bg-card hover:border-primary/30 flex h-full overflow-hidden rounded-xl border transition-colors">
      <div className="bg-muted w-24 shrink-0 overflow-hidden">
        <img
          alt={ingredient.imageUrl ? ingredient.name : ""}
          className="size-full object-cover"
          loading="lazy"
          onError={({ currentTarget }) => {
            if (currentTarget.getAttribute("src") !== PLACEHOLDER_IMAGE) {
              currentTarget.src = PLACEHOLDER_IMAGE;
            }
          }}
          referrerPolicy="no-referrer"
          src={ingredient.imageUrl || PLACEHOLDER_IMAGE}
        />
      </div>
      <div className="min-w-0 grow space-y-1 px-3 py-2.5">
        <h3 className="text-primary line-clamp-2 font-semibold wrap-break-word">
          <Link
            className="hover:underline"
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
          <Badge variant="secondary">{DISPLAY_UNITS[ingredient.unit]}</Badge>
          {archived ? <Badge variant="secondary">Archivado</Badge> : null}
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
