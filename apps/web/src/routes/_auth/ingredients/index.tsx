import { ingredientListSchema } from "@suni/db/validation/ingredients";
import { Button } from "@suni/ui/components/button";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { Plus, FlaskConical } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { IngredientFilters } from "@/components/ingredients/ingredient-filters";
import { IngredientFormDialog } from "@/components/ingredients/ingredient-form-dialog";
import { IngredientTable } from "@/components/ingredients/ingredient-table";
import { PageHeader } from "@/components/page-header";
import { matchingName } from "@/components/shared/filters";
import { StatusTabs } from "@/components/shared/status-tabs";
import { useListIngredients } from "@/hooks/use-ingredients";
import { authClient } from "@/lib/auth-client";

/* oxlint-disable promise/prefer-await-to-then, github/no-then -- zod `.catch()` is not Promise.catch */
const searchSchema = ingredientListSchema.extend({
  name: z.string().default("").catch(""),
  status: ingredientListSchema.shape.status.catch("active"),
});
/* oxlint-enable promise/prefer-await-to-then, github/no-then */

const defaultFilters = searchSchema.parse({});

const LIST_COPY = {
  loading: "Cargando ingredientes",
  error: "No se pudieron cargar los ingredientes",
  notFound: "No se encontraron ingredientes",
  empty: "No hay ingredientes para mostrar",
  emptyHint: "Los ingredientes registrados aparecerán aquí",
};

export const Route = createFileRoute("/_auth/ingredients/")({
  validateSearch: searchSchema,
  search: { middlewares: [stripSearchParams(defaultFilters)] },
  component: RouteComponent,
});

function RouteComponent() {
  const { name, status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const role = Route.useRouteContext({ select: (ctx) => ctx.role });

  const canCreate = authClient.admin.checkRolePermission({
    role,
    permissions: { ingredient: ["create"] },
  });

  const query = useListIngredients({ status });
  const ingredients = matchingName(query.data ?? [], name);
  const [creating, setCreating] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          canCreate ? (
            <Button onClick={() => setCreating(true)}>
              <Plus aria-hidden />
              Nuevo ingrediente
            </Button>
          ) : undefined
        }
        description="Sustancias que Suni compra a sus proveedores"
        icon={FlaskConical}
        title="Catálogo de ingredientes"
      />
      <StatusTabs
        onValueChange={(next) =>
          navigate({
            search: (prev) => ({ ...prev, status: next }),
            replace: true,
          })
        }
        value={status}
      >
        <IngredientFilters />
        <IngredientTable
          copy={LIST_COPY}
          hasFilters={name.trim() !== ""}
          ingredients={ingredients}
          query={query}
        />
      </StatusTabs>
      {canCreate ? (
        <IngredientFormDialog
          onOpenChange={setCreating}
          onSuccess={(ingredientId) =>
            navigate({
              to: "/ingredients/$ingredientId",
              params: { ingredientId },
            })
          }
          open={creating}
        />
      ) : null}
    </div>
  );
}
