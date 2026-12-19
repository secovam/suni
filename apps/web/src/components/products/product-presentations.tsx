import type { AppRouterOutputs } from "@suni/api/routers/index";
import { PRODUCT_UNIT_LABELS } from "@suni/db/schema/product-enums";
import { fromBaseQuantity } from "@suni/db/validation/units";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  Dialog,
  DialogContent,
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
import { RowActionsMenu } from "@/components/shared/row-actions-menu";
import { StatusSegmented } from "@/components/shared/status-tabs";
import { useSetProductPresentationArchived } from "@/hooks/use-product-presentations";
import { formatMxn } from "@/utils/format-money";

import { ProductPresentationForm } from "./product-presentation-form";

type Product = AppRouterOutputs["products"]["get"];

type Presentation = Product["presentations"][number];

type Action =
  | { kind: "create" }
  | { kind: "edit" | "status"; presentation: Presentation };

const EMPTY_MESSAGES = {
  active: "No hay presentaciones activas.",
  archived: "No hay presentaciones archivadas.",
  all: "Este producto todavía no tiene presentaciones.",
} satisfies Record<StatusFilter, string>;

export function ProductPresentations({ product }: { product: Product }) {
  const [action, setAction] = useState<Action>();
  const [status, setStatus] = useState<StatusFilter>("active");
  const focus = useRef<HTMLDivElement>(null);
  const archive = useSetProductPresentationArchived();
  const editing = action?.kind === "edit" ? action.presentation : undefined;
  const presentations = byStatus(product.presentations)[status];

  return (
    <section
      aria-labelledby="product-presentations"
      className="bg-card rounded-xl border p-4"
    >
      <div
        className="mb-4 flex flex-wrap items-center justify-between gap-3"
        ref={focus}
        tabIndex={-1}
      >
        <h2 id="product-presentations" className="font-semibold">
          Presentaciones
        </h2>
        <Button
          onClick={() => setAction({ kind: "create" })}
          size="sm"
          type="button"
        >
          Agregar presentación
        </Button>
      </div>
      {product.presentations.length > 0 ? (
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
          {product.presentations.length === 0
            ? EMPTY_MESSAGES.all
            : EMPTY_MESSAGES[status]}
        </p>
      ) : (
        <Table aria-label="Presentaciones del producto">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Presentación</TableHead>
              <TableHead scope="col">Contenido</TableHead>
              <TableHead scope="col">Precio (MXN)</TableHead>
              <TableHead className="w-12" scope="col">
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {presentations.map((presentation) => (
              <TableRow key={presentation.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {presentation.imageUrl ? (
                      <img
                        alt=""
                        className="size-10 rounded-lg object-cover"
                        height={40}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        src={presentation.imageUrl}
                        width={40}
                      />
                    ) : null}
                    {presentation.name}
                  </div>
                  {presentation.archived ? (
                    <Badge className="ml-2" variant="secondary">
                      Archivada
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell>
                  {fromBaseQuantity(presentation.content, "piece")}{" "}
                  {PRODUCT_UNIT_LABELS[presentation.unit]}
                </TableCell>
                <TableCell>{formatMxn(presentation.price)}</TableCell>
                <TableCell className="text-right">
                  <RowActionsMenu
                    archived={!!presentation.archived}
                    name={presentation.name}
                    onChangeStatus={() =>
                      setAction({ kind: "status", presentation })
                    }
                    onEdit={() => setAction({ kind: "edit", presentation })}
                  />
                </TableCell>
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
          onOpenChange={(open) => {
            if (!open) {
              setAction(undefined);
            }
          }}
          open
        />
      ) : null}
      {action && action.kind !== "status" ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setAction(undefined);
            }
          }}
        >
          <DialogContent finalFocus={focus}>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Editar presentación" : "Agregar presentación"}
              </DialogTitle>
            </DialogHeader>
            <ProductPresentationForm
              product={product}
              presentation={editing}
              onClose={() => setAction(undefined)}
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </section>
  );
}
