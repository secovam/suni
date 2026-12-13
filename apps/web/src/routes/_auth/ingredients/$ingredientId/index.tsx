import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Archive, ArchiveRestore, Pencil, FlaskConical } from "lucide-react";
import { useRef, useState } from "react";

import { IngredientFormDialog } from "@/components/ingredients/ingredient-form-dialog";
import { IngredientOffers } from "@/components/ingredients/ingredient-offers";
import { IngredientPresentations } from "@/components/ingredients/ingredient-presentations";
import { IngredientSummary } from "@/components/ingredients/ingredient-summary";
import { PageHeader } from "@/components/page-header";
import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import {
  ingredientQueryOptions,
  useGetIngredient,
  useSetIngredientArchived,
} from "@/hooks/use-ingredients";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/_auth/ingredients/$ingredientId/")({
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
  const { data: ingredient } = useGetIngredient(ingredientId);
  const role = Route.useRouteContext({ select: (ctx) => ctx.role });

  const canUpdate = authClient.admin.checkRolePermission({
    role,
    permissions: { ingredient: ["update"] },
  });

  const canArchive = authClient.admin.checkRolePermission({
    role,
    permissions: { ingredient: ["archive"] },
  });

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
      <IngredientSummary ingredient={ingredient} />
      <IngredientPresentations
        canManage={canUpdate && !isArchived}
        ingredient={ingredient}
      />
      <IngredientOffers
        canManage={canUpdate && !isArchived}
        ingredient={ingredient}
      />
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
