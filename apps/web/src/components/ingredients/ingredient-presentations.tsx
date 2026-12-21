import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { fromBaseQuantity } from "@suni/db/validation/units";
import { Badge } from "@suni/ui/components/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@suni/ui/components/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";
import { useRef, useState } from "react";

import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import { byStatus } from "@/components/shared/filters";
import type { StatusFilter } from "@/components/shared/filters";
import { PresentationsHeader } from "@/components/shared/presentations-header";
import { RowActionsMenu } from "@/components/shared/row-actions-menu";
import { useSetIngredientPresentationArchived } from "@/hooks/use-ingredient-presentations";
import { formatMxn } from "@/utils/format-money";

import { IngredientPresentationForm } from "./ingredient-presentation-form";

type Ingredient = AppRouterOutputs["ingredients"]["get"];

type Presentation = Ingredient["presentations"][number];

type Action =
  | { kind: "create" }
  | { kind: "edit" | "status"; presentation: Presentation };

const EMPTY_MESSAGES = {
  active: "No hay presentaciones activas.",
  archived: "No hay presentaciones archivadas.",
  all: "Este ingrediente solo tiene la opción base.",
} satisfies Record<StatusFilter, string>;

export function IngredientPresentations({
  ingredient,
  canManage,
}: {
  ingredient: Ingredient;
  canManage: boolean;
}) {
  const [action, setAction] = useState<Action>();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<StatusFilter>("active");
  const focus = useRef<HTMLDivElement>(null);
  const archive = useSetIngredientPresentationArchived();
  const editing = action?.kind === "edit" ? action.presentation : undefined;
  const presentations = byStatus(ingredient.presentations)[status];

  function show(next: Action) {
    setAction(next);
    setOpen(true);
  }

  return (
    <section
      aria-labelledby="ingredient-presentations"
      className="bg-card min-w-0 rounded-xl border p-4"
    >
      <PresentationsHeader
        canManage={canManage}
        focusRef={focus}
        hasPresentations={ingredient.presentations.length > 0}
        headingId="ingredient-presentations"
        onCreate={() => show({ kind: "create" })}
        onStatusChange={setStatus}
        status={status}
      />
      {presentations.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          {ingredient.presentations.length === 0
            ? EMPTY_MESSAGES.all
            : EMPTY_MESSAGES[status]}
        </p>
      ) : (
        <Table aria-label="Presentaciones del ingrediente">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Presentación</TableHead>
              <TableHead scope="col">Contenido</TableHead>
              <TableHead scope="col">Precio por envase</TableHead>
              {canManage ? (
                <TableHead className="w-12" scope="col">
                  <span className="sr-only">Acciones</span>
                </TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {presentations.map((presentation) => (
              <TableRow key={presentation.id}>
                <TableCell>
                  {presentation.name}
                  {presentation.archived ? (
                    <Badge className="ml-2" variant="secondary">
                      Archivada
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell>
                  {fromBaseQuantity(presentation.content, "piece")}{" "}
                  {DISPLAY_UNITS[ingredient.unit]}
                </TableCell>
                <TableCell>{formatMxn(presentation.price)} MXN</TableCell>
                {canManage ? (
                  <TableCell className="text-right">
                    <RowActionsMenu
                      archived={!!presentation.archived}
                      name={presentation.name}
                      onChangeStatus={() =>
                        show({ kind: "status", presentation })
                      }
                      onEdit={() => show({ kind: "edit", presentation })}
                    />
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {action?.kind === "status" ? (
        <ChangeStatusDialog
          entity={action.presentation}
          finalFocus={focus}
          mutation={archive}
          noun="la presentación"
          onOpenChange={setOpen}
          open={open}
        />
      ) : null}
      {action && action.kind !== "status" ? (
        <Dialog onOpenChange={setOpen} open={open}>
          <DialogContent finalFocus={focus}>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Editar presentación" : "Agregar presentación"}
              </DialogTitle>
              <DialogDescription>
                {editing
                  ? "Actualiza el contenido y el precio de esta presentación."
                  : "Define el contenido y el precio de la nueva presentación."}
              </DialogDescription>
            </DialogHeader>
            <IngredientPresentationForm
              ingredient={ingredient}
              key={`${editing?.id ?? "new"}-${open}`}
              presentation={editing}
              onClose={() => setOpen(false)}
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </section>
  );
}
