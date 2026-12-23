import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { fromBaseQuantity } from "@suni/db/validation/units";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@suni/ui/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@suni/ui/components/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";
import { MoreVertical, Pencil, UserPlus } from "lucide-react";
import { useRef, useState } from "react";

import { ArchiveMenuItem } from "@/components/shared/archive-menu-item";
import { ChangeStatusDialog } from "@/components/shared/change-status-dialog";
import { byStatus } from "@/components/shared/filters";
import type { StatusFilter } from "@/components/shared/filters";
import { StatusSegmented } from "@/components/shared/status-tabs";
import { useSetIngredientPresentationArchived } from "@/hooks/use-ingredient-presentations";
import { formatMxn } from "@/utils/format-money";

import { IngredientPresentationForm } from "./ingredient-presentation-form";

type Ingredient = AppRouterOutputs["ingredients"]["get"];

type Presentation = Ingredient["presentations"][number];

type Action =
  | { kind: "create" }
  | { kind: "edit" | "copy" | "status"; presentation: Presentation };

const FORM_TITLES = {
  create: "Agregar presentación",
  edit: "Editar presentación",
  copy: "Añadir proveedor",
};

const EMPTY_MESSAGES = {
  active: "No hay presentaciones activas.",
  archived: "No hay presentaciones archivadas.",
  all: "Este ingrediente todavía no tiene presentaciones.",
} satisfies Record<StatusFilter, string>;

function isEditable(presentation: Presentation) {
  const { offer } = presentation;

  return (
    !presentation.archived && !offer?.archived && !offer?.supplier.archived
  );
}

export function IngredientPresentations({
  ingredient,
  canCreate,
  canUpdate,
  canArchive,
}: {
  ingredient: Ingredient;
  canCreate: boolean;
  canUpdate: boolean;
  canArchive: boolean;
}) {
  const canManage = [canCreate, canUpdate, canArchive].includes(true);
  const [action, setAction] = useState<Action>();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<StatusFilter>("active");
  const focus = useRef<HTMLDivElement>(null);
  const archive = useSetIngredientPresentationArchived();
  const editing = action?.kind === "edit" ? action.presentation : undefined;
  const copying = action?.kind === "copy" ? action.presentation : undefined;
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
      <div
        className="mb-4 flex flex-wrap items-center justify-between gap-3"
        ref={focus}
        tabIndex={-1}
      >
        <h2 id="ingredient-presentations" className="font-semibold">
          Presentaciones
        </h2>
        {canCreate ? (
          <Button
            onClick={() => show({ kind: "create" })}
            size="sm"
            type="button"
          >
            Agregar presentación
          </Button>
        ) : null}
      </div>
      {ingredient.presentations.length > 0 ? (
        <div className="mb-4">
          <StatusSegmented
            gender="feminine"
            onValueChange={setStatus}
            value={status}
          />
        </div>
      ) : null}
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
              <TableHead scope="col">Proveedor</TableHead>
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
                  {presentation.offer?.supplier.name ??
                    "Sin proveedor asignado"}
                </TableCell>
                <TableCell>
                  {fromBaseQuantity(presentation.content, "piece")}{" "}
                  {DISPLAY_UNITS[ingredient.unit]}
                </TableCell>
                <TableCell>{formatMxn(presentation.price)} MXN</TableCell>
                {canManage ? (
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button size="icon-sm" variant="ghost" />}
                      >
                        <span className="sr-only">
                          Acciones de {presentation.name}
                          {presentation.offer
                            ? `, ${presentation.offer.supplier.name}`
                            : ""}
                        </span>
                        <MoreVertical aria-hidden className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          {canCreate ? (
                            <DropdownMenuItem
                              onClick={() =>
                                show({ kind: "copy", presentation })
                              }
                            >
                              <UserPlus aria-hidden />
                              Añadir proveedor
                            </DropdownMenuItem>
                          ) : null}
                          {canUpdate && isEditable(presentation) ? (
                            <DropdownMenuItem
                              onClick={() =>
                                show({ kind: "edit", presentation })
                              }
                            >
                              <Pencil aria-hidden />
                              Editar
                            </DropdownMenuItem>
                          ) : null}
                          {canArchive ? (
                            <ArchiveMenuItem
                              isOwnArchived={!!presentation.archived}
                              onClick={() =>
                                show({ kind: "status", presentation })
                              }
                            />
                          ) : null}
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
              <DialogTitle>{FORM_TITLES[action.kind]}</DialogTitle>
              <DialogDescription>
                {copying
                  ? `Se copiarán el nombre y el contenido de ${copying.name}.`
                  : "Indica el proveedor, contenido y precio de la presentación."}
              </DialogDescription>
            </DialogHeader>
            <IngredientPresentationForm
              ingredient={ingredient}
              key={`${action.kind}-${editing?.id ?? copying?.id ?? "new"}-${open}`}
              presentation={editing}
              template={copying}
              onClose={() => setOpen(false)}
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </section>
  );
}
