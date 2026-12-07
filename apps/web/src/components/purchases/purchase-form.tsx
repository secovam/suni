import type {
  AppRouterInputs,
  AppRouterOutputs,
} from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import {
  PURCHASE_MAX_ITEMS,
  PURCHASE_NOTES_MAX_LENGTH,
  purchaseLineKey,
  purchaseOrderItemSchema,
  purchaseSaveSchema,
} from "@suni/db/validation/purchase-orders";
import {
  formatCents,
  fromBaseQuantity,
  linesCents,
  toBaseQuantity,
} from "@suni/db/validation/units";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";
import { revalidateLogic } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { ClipboardList, Trash2 } from "lucide-react";

import { useAppForm } from "@/components/form/use-app-form";
import { formatIngredientPrice } from "@/components/ingredients/format-ingredient-price";
import { useListIngredientSuppliers } from "@/hooks/use-ingredient-suppliers";
import { useCreatePurchase, useUpdatePurchase } from "@/hooks/use-purchases";

import { PurchaseCatalogSheet } from "./purchase-catalog";
import { purchaseAmount } from "./purchase-display";
import { PurchaseLeaveDialog } from "./purchase-leave-dialog";
import { PurchasePresentationSelect } from "./purchase-presentation-select";

type PurchaseInput = AppRouterInputs["purchases"]["create"];

type Purchase = AppRouterOutputs["purchases"]["get"];

const INITIAL_VALUES: PurchaseInput = { notes: "", items: [], status: "draft" };

type PurchaseLine = PurchaseInput["items"][number];

type SaveStatus = "draft" | "generated";

function PurchaseFormActions({
  count,
  saving,
  onSubmit,
}: {
  count: number;
  saving: boolean;
  onSubmit: (status: SaveStatus) => void;
}) {
  const disabled = saving || count === 0;

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button
        disabled={disabled}
        onClick={() => onSubmit("draft")}
        type="button"
        variant="outline"
      >
        Guardar borrador
      </Button>
      <Button
        disabled={disabled}
        onClick={() => onSubmit("generated")}
        type="button"
      >
        {saving ? "Guardando…" : "Generar orden"}
      </Button>
    </div>
  );
}

function EmptyPurchaseItems() {
  return (
    <div className="text-muted-foreground flex flex-col items-center gap-2 px-4 py-12 text-center">
      <span className="bg-muted mb-1 rounded-full p-3">
        <ClipboardList aria-hidden className="size-6" />
      </span>
      <p className="text-foreground text-sm font-medium">
        No hay ingredientes agregados
      </p>
      <p className="text-sm">
        Abre el catálogo para agregar la primera partida.
      </p>
    </div>
  );
}

function preparePurchaseDraft(draft?: Purchase) {
  const snapshots = new Map(
    draft?.orders.flatMap((order) =>
      order.items.map(
        (item) =>
          [
            purchaseLineKey(item),
            {
              name: item.ingredientName,
              unit: item.unit,
              price: item.unitPrice,
              presentationLabel: item.presentationLabel,
              supplier: { name: order.supplierName },
            },
          ] as const
      )
    )
  );

  const defaultValues: PurchaseInput = draft
    ? {
        status: "draft",
        notes: draft.notes,
        items: draft.orders.flatMap((order) =>
          order.items.map(({ offerId, quantity, presentationId, unit }) => ({
            offerId,
            quantity: fromBaseQuantity(quantity, unit),
            presentationId: presentationId ?? "",
          }))
        ),
      }
    : INITIAL_VALUES;

  return { snapshots, defaultValues };
}

type Supply = AppRouterOutputs["ingredientSuppliers"]["list"][number];

type Snapshots = ReturnType<typeof preparePurchaseDraft>["snapshots"];

function lineDetails(
  item: PurchaseLine,
  byId: ReadonlyMap<string, Supply>,
  snapshots: Snapshots
) {
  const supply = byId.get(item.offerId);
  const snapshot = snapshots.get(purchaseLineKey(item));

  if (!supply) {
    return snapshot;
  }

  const presentation = supply.ingredient.presentations.find(
    ({ id }) => id === item.presentationId
  );

  if (item.presentationId && !presentation) {
    return snapshot;
  }

  return {
    name: supply.ingredient.name,
    unit: presentation ? ("piece" as const) : supply.ingredient.unit,
    supplier: supply.supplier,
    price: presentation?.price ?? supply.price,
  };
}

function estimateTotal(
  items: PurchaseLine[],
  getLine: (item: PurchaseLine) => ReturnType<typeof lineDetails>
) {
  const parsed = purchaseOrderItemSchema.array().safeParse(items);

  if (!parsed.success) {
    return null;
  }

  const priced = parsed.data.map((item) => {
    const line = getLine(item);

    return {
      quantity: line ? toBaseQuantity(item.quantity, line.unit) : item.quantity,
      unitPrice: line?.price ?? null,
    };
  });

  return formatCents(linesCents(priced));
}

export function PurchaseForm({ draft }: { draft?: Purchase }) {
  const navigate = useNavigate();
  const create = useCreatePurchase();
  const update = useUpdatePurchase();
  const saving = create.isPending || update.isPending;
  const catalog = useListIngredientSuppliers({ status: "active" });

  const byId = new Map((catalog.data ?? []).map((value) => [value.id, value]));

  const { snapshots, defaultValues } = preparePurchaseDraft(draft);

  const getLine = (item: PurchaseLine) => lineDetails(item, byId, snapshots);

  function onSuccess({ id }: { id: string }) {
    navigate({
      ignoreBlocker: true,
      to: "/purchases/$purchaseId",
      params: { purchaseId: id },
    });
  }

  // The API converts kg/L to g/ml, so it must receive the raw form values.
  function persist(
    payload: PurchaseInput,
    onSaved: (data: { id: string }) => void
  ) {
    if (draft) {
      update.mutate({ ...payload, id: draft.id }, { onSuccess: onSaved });
    } else {
      create.mutate(payload, { onSuccess: onSaved });
    }
  }

  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: purchaseSaveSchema },
    onSubmit: ({ value }) => persist(value, onSuccess),
  });

  function submit(status: SaveStatus) {
    if (saving) {
      return;
    }

    form.setFieldValue("status", status);
    form.handleSubmit();
  }

  function saveAndLeave(proceed: () => void, reset: () => void) {
    const values: PurchaseInput = { ...form.state.values, status: "draft" };

    if (!purchaseSaveSchema.safeParse(values).success) {
      reset();
      submit("draft");

      return;
    }

    persist(values, proceed);
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        submit("draft");
      }}
    >
      <form.Subscribe selector={(state) => state.values.items}>
        {(items) => {
          const selected = new Set(items.map(purchaseLineKey));

          return (
            <section
              aria-labelledby="purchase-order-heading"
              className="bg-card min-w-0 overflow-hidden rounded-xl border"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <h2
                    className="text-sm font-semibold"
                    id="purchase-order-heading"
                  >
                    Partidas de la orden
                  </h2>
                  <Badge variant="secondary">{items.length}</Badge>
                </div>
                <PurchaseCatalogSheet
                  disabled={items.length >= PURCHASE_MAX_ITEMS || saving}
                  saving={saving}
                  onAdd={(offer, presentationId) =>
                    form.pushFieldValue("items", {
                      offerId: offer.id,
                      quantity: "1",
                      presentationId: presentationId ?? "",
                    })
                  }
                  query={catalog}
                  selected={selected}
                />
              </div>
              {items.length === 0 ? (
                <EmptyPurchaseItems />
              ) : (
                <Table
                  aria-label="Partidas de la orden"
                  className="min-w-[40rem]"
                >
                  <TableHeader>
                    <TableRow>
                      <TableHead scope="col">Ingrediente</TableHead>
                      <TableHead scope="col">Proveedor</TableHead>
                      <TableHead scope="col" className="w-28">
                        Cantidad
                      </TableHead>
                      <TableHead scope="col" className="w-36">
                        Precio unitario
                      </TableHead>
                      <TableHead scope="col" className="text-right">
                        Importe
                      </TableHead>
                      <TableHead scope="col">
                        <span className="sr-only">Acciones</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item, index) => {
                      const { offerId, presentationId } = item;
                      const key = purchaseLineKey(item);
                      const supply = byId.get(offerId);
                      const ingredient = getLine(item);
                      const snapshot = snapshots.get(key);

                      const unavailable =
                        presentationId &&
                        !supply?.ingredient.presentations.some(
                          ({ id }) => id === presentationId
                        );

                      const name =
                        ingredient?.name ?? "Ingrediente no disponible";

                      const unit = ingredient
                        ? DISPLAY_UNITS[ingredient.unit]
                        : "";

                      return (
                        <TableRow key={key}>
                          <TableCell>
                            <span className="font-medium">{name}</span>
                            {supply &&
                            (supply.ingredient.presentations.length > 0 ||
                              presentationId) ? (
                              <div className="mt-1">
                                <PurchasePresentationSelect
                                  supply={supply}
                                  value={presentationId ?? ""}
                                  selected={selected}
                                  unavailableLabel={
                                    unavailable
                                      ? snapshot?.presentationLabel ||
                                        "Presentación"
                                      : undefined
                                  }
                                  disabled={saving}
                                  onChange={(value) =>
                                    form.setFieldValue(
                                      `items[${index}].presentationId`,
                                      value
                                    )
                                  }
                                />
                              </div>
                            ) : (
                              <span className="text-muted-foreground block text-xs">
                                {snapshot?.presentationLabel || unit}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className="text-muted-foreground">
                              {ingredient?.supplier.name}
                            </span>
                          </TableCell>
                          <TableCell className="[&_label]:sr-only">
                            <form.AppField name={`items[${index}].quantity`}>
                              {(field) => (
                                <field.TextField
                                  disabled={saving}
                                  label={`Cantidad de ${name} (${unit})`}
                                  min={presentationId ? 1 : 0.001}
                                  required
                                  step={presentationId ? 1 : "any"}
                                  type="number"
                                />
                              )}
                            </form.AppField>
                          </TableCell>
                          <TableCell>
                            {ingredient
                              ? formatIngredientPrice({
                                  price: ingredient.price,
                                  unit: ingredient.unit,
                                })
                              : "Sin precio"}
                          </TableCell>
                          <TableCell className="text-right">
                            {purchaseAmount(estimateTotal([item], getLine))}
                          </TableCell>
                          <TableCell>
                            <Button
                              aria-label={`Quitar ${name}`}
                              disabled={saving}
                              onClick={() =>
                                form.removeFieldValue("items", index)
                              }
                              size="icon-sm"
                              type="button"
                              variant="ghost"
                            >
                              <Trash2 aria-hidden />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell className="text-right" colSpan={4}>
                        Total estimado (MXN)
                      </TableCell>
                      <TableCell className="text-right">
                        <strong className="tabular-nums">
                          {purchaseAmount(estimateTotal(items, getLine))}
                        </strong>
                      </TableCell>
                      <TableCell />
                    </TableRow>
                  </TableFooter>
                </Table>
              )}
            </section>
          );
        }}
      </form.Subscribe>
      <form.AppField name="notes">
        {(field) => (
          <field.TextField
            disabled={saving}
            label="Notas"
            maxLength={PURCHASE_NOTES_MAX_LENGTH}
          />
        )}
      </form.AppField>
      <form.Subscribe selector={(state) => state.values.items.length}>
        {(count) => (
          <PurchaseFormActions
            count={count}
            onSubmit={submit}
            saving={saving}
          />
        )}
      </form.Subscribe>
      <PurchaseLeaveDialog
        canSave={() => form.state.values.items.length > 0}
        hasChanges={() => !form.state.isDefaultValue}
        onSave={saveAndLeave}
        saving={saving}
      />
    </form>
  );
}
