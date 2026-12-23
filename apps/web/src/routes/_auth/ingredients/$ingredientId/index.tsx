import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@suni/ui/components/tabs";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Archive, ArchiveRestore, Pencil, FlaskConical } from "lucide-react";
import { useRef, useState } from "react";

import { IngredientFormDialog } from "@/components/ingredients/ingredient-form-dialog";
import { IngredientPresentations } from "@/components/ingredients/ingredient-presentations";
import { IngredientPriceHistory } from "@/components/ingredients/ingredient-price-history";
import { IngredientSummary } from "@/components/ingredients/ingredient-summary";
import { PageHeader } from "@/components/page-header";
import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import {
  ingredientQueryOptions,
  useGetIngredient,
  useSetIngredientArchived,
} from "@/hooks/use-ingredients";

export const Route = createFileRoute("/_auth/ingredients/$ingredientId/")({
  validateSearch: (search: { tab?: unknown }): { tab?: "prices" } =>
    search.tab === "prices" ? { tab: "prices" } : {},
  loader: async ({ context: { queryClient }, params: { ingredientId } }) => {
    const ingredient = await queryClient.query(
      ingredientQueryOptions(ingredientId)
    );

    return { breadcrumbLabel: ingredient.name };
  },
  component: RouteComponent,
  errorComponent: () => (
    <div className="flex flex-col items-center gap-3 p-8 text-center">
      <p className="text-destructive text-sm" role="alert">
        No se pudo cargar el ingrediente. Puede que ya no exista.
      </p>
      <Button
        nativeButton={false}
        render={<Link to="/ingredients" />}
        variant="outline"
      >
        Volver al catálogo
      </Button>
    </div>
  ),
});

function RouteComponent() {
  const { ingredientId } = Route.useParams();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: ingredient } = useGetIngredient(ingredientId);
  const can = Route.useRouteContext({ select: (ctx) => ctx.can });
  const canUpdate = can({ ingredient: ["update"] });
  const canCreate = can({ ingredient: ["create"] });
  const canArchive = can({ ingredient: ["archive"] });
  const router = useRouter();
  const [dialog, setDialog] = useState<"edit" | "status">();
  const statusButton = useRef<HTMLButtonElement>(null);
  const archive = useSetIngredientArchived();
  const isArchived = !!ingredient.archived;
  const showEdit = canUpdate && !isArchived;

  const archiveButton = canArchive ? (
    <Button
      onClick={() => setDialog("status")}
      ref={statusButton}
      variant="outline"
    >
      {isArchived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
      {isArchived ? "Desarchivar" : "Archivar"}
    </Button>
  ) : null;

  const actions =
    showEdit || canArchive ? (
      <>
        {showEdit ? (
          <Button onClick={() => setDialog("edit")}>
            <Pencil aria-hidden />
            Editar
          </Button>
        ) : null}
        {archiveButton}
      </>
    ) : undefined;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={actions}
        description={null}
        icon={FlaskConical}
        title={ingredient.name}
        titleBadge={
          isArchived ? (
            <Badge className="shrink-0" variant="secondary">
              Archivado
            </Badge>
          ) : null
        }
      />
      <Tabs
        onValueChange={(value) =>
          navigate({
            search: value === "prices" ? { tab: "prices" } : {},
          })
        }
        value={tab ?? "details"}
      >
        <TabsList aria-label="Detalle del ingrediente">
          <TabsTrigger value="details">General</TabsTrigger>
          <TabsTrigger value="prices">Historial de precios</TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <div className="space-y-6">
            <IngredientSummary ingredient={ingredient} />
            <IngredientPresentations
              canArchive={canArchive && !isArchived}
              canCreate={canCreate && !isArchived}
              canUpdate={canUpdate && !isArchived}
              ingredient={ingredient}
            />
          </div>
        </TabsContent>
        <TabsContent value="prices">
          <IngredientPriceHistory ingredient={ingredient} key={ingredientId} />
        </TabsContent>
      </Tabs>
      {canUpdate ? (
        <IngredientFormDialog
          ingredient={ingredient}
          onOpenChange={(open) => setDialog(open ? "edit" : undefined)}
          // The breadcrumb reads the name from the loader, which mutations do not refresh.
          onSuccess={() => router.invalidate()}
          open={dialog === "edit"}
        />
      ) : null}
      {canArchive ? (
        <ChangeStatusDialog
          entity={ingredient}
          finalFocus={statusButton}
          mutation={archive}
          noun="al ingrediente"
          onOpenChange={(open) => setDialog(open ? "status" : undefined)}
          open={dialog === "status"}
        />
      ) : null}
    </div>
  );
}
