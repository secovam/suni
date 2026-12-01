import type {
  AppRouterInputs,
  AppRouterOutputs,
} from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import {
  purchaseCreateSchema,
  purchaseOrderItemSchema,
} from "@suni/db/validation/purchase-orders";
import {
  fromBasePrice,
  fromBaseQuantity,
  lineCents,
} from "@suni/db/validation/units";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@suni/ui/components/sheet";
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
import { ClipboardList, Plus, Trash2, X } from "lucide-react";

import { useAppForm } from "@/components/form/use-app-form";
import { useListIngredientSuppliers } from "@/hooks/use-ingredient-suppliers";
import { useCreatePurchase, useUpdatePurchase } from "@/hooks/use-purchases";

import { PurchaseCatalog } from "./purchase-catalog";
import { purchaseAmount } from "./purchase-display";
import { PurchaseLeaveDialog } from "./purchase-leave-dialog";

type PurchaseInput = AppRouterInputs["purchases"]["create"];

type Purchase = Extract<
  AppRouterOutputs["purchases"]["get"],
  { scope: "purchase" }
>;

const INITIAL_VALUES: PurchaseInput = { notes: "", items: [], status: "draft" };

function estimateTotal(items: PurchaseInput["items"]) {
  let cents = 0n;

  for (const item of items) {
    const result = purchaseOrderItemSchema.safeParse(item);

    if (!result.success) {
      return null;
    }

    const { quantity, unitPrice } = result.data;

    if (unitPrice === null) {
      return null;
    }

    cents += lineCents(quantity, unitPrice);
  }

  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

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
            item.offerId,
            {
              name: item.ingredientName,
              unit: item.unit,
              supplier: { name: order.supplierName },
            },
          ] as const
      )
    )
  );

  // The draft stores g/ml and prices per g/ml; the form works in kg/L.
  const defaultValues: PurchaseInput = draft
    ? {
        status: "draft",
        notes: draft.notes,
        items: draft.orders.flatMap((order) =>
          order.items.map(({ offerId, quantity, unitPrice }) => ({
            offerId,
            quantity: fromBaseQuantity(quantity),
            unitPrice: unitPrice === null ? "" : fromBasePrice(unitPrice),
          }))
        ),
      }
    : INITIAL_VALUES;

  return { snapshots, defaultValues };
}

export function PurchaseForm({ draft }: { draft?: Purchase }) {
  const navigate = useNavigate();
  const create = useCreatePurchase();
  const update = useUpdatePurchase();
  const saving = create.isPending || update.isPending;
  const catalog = useListIngredientSuppliers({ status: "active" });
  const offers = catalog.data ?? [];

  const byId = new Map(
    offers.map(({ id, ingredient, supplier }) => [
      id,
      { name: ingredient.name, unit: ingredient.unit, supplier },
    ])
  );

  const { snapshots, defaultValues } = preparePurchaseDraft(draft);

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
    validators: { onDynamic: purchaseCreateSchema },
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

    if (!purchaseCreateSchema.safeParse(values).success) {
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
      <form.Field name="items" mode="array">
        {(lines) => {
          const items = lines.state.value;

          const selected = new Set(items.map(({ offerId }) => offerId));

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
                <Sheet>
                  <SheetTrigger
                    render={
                      <Button disabled={saving} size="sm" type="button" />
                    }
                  >
                    <Plus aria-hidden /> Agregar ingredientes
                  </SheetTrigger>
                  <SheetContent
                    className="data-[side=right]:w-full data-[side=right]:sm:max-w-2xl"
                    showCloseButton={false}
                  >
                    <div className="border-b">
                      <SheetHeader>
                        <SheetTitle>Agregar ingredientes</SheetTitle>
                        <SheetDescription>
                          Busca ingredientes y selecciónalos para la orden.
                        </SheetDescription>
                        <SheetClose
                          render={
                            <Button
                              aria-label="Cerrar catálogo"
                              className="absolute top-3 right-3"
                              size="icon-sm"
                              type="button"
                              variant="ghost"
                            />
                          }
                        >
                          <X aria-hidden />
                        </SheetClose>
                      </SheetHeader>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                      <PurchaseCatalog
                        offers={offers}
                        query={catalog}
                        selected={selected}
                        disabled={items.length >= 500 || saving}
                        onAdd={(offer) =>
                          lines.pushValue({
                            offerId: offer.id,
                            quantity: "1",
                            unitPrice:
                              offer.price === null
                                ? ""
                                : fromBasePrice(offer.price),
                          })
                        }
                      />
                    </div>
                  </SheetContent>
                </Sheet>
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
                    {items.map(({ offerId }, index) => {
                      const ingredient =
                        byId.get(offerId) ?? snapshots.get(offerId);

                      const name =
                        ingredient?.name ?? "Ingrediente no disponible";

                      const unit = ingredient
                        ? DISPLAY_UNITS[ingredient.unit]
                        : "";

                      return (
                        <TableRow key={offerId}>
                          <TableCell>
                            <span className="font-medium">{name}</span>
                            {ingredient ? (
                              <span className="text-muted-foreground block text-xs">
                                {unit}
                              </span>
                            ) : null}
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
                                  inputMode="decimal"
                                  label={`Cantidad de ${name} (${unit})`}
                                  required
                                />
                              )}
                            </form.AppField>
                          </TableCell>
                          <TableCell className="[&_label]:sr-only">
                            <form.AppField name={`items[${index}].unitPrice`}>
                              {(field) => (
                                <field.TextField
                                  disabled={saving}
                                  inputMode="decimal"
                                  label={`Precio de ${name} por ${unit} (MXN)`}
                                  required
                                />
                              )}
                            </form.AppField>
                          </TableCell>
                          <TableCell className="text-right">
                            <form.Subscribe
                              selector={(state) => state.values.items[index]}
                            >
                              {(item) =>
                                purchaseAmount(
                                  item ? estimateTotal([item]) : null
                                )
                              }
                            </form.Subscribe>
                          </TableCell>
                          <TableCell>
                            <Button
                              aria-label={`Quitar ${name}`}
                              disabled={saving}
                              onClick={() => lines.removeValue(index)}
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
                        <form.Subscribe
                          selector={(state) => state.values.items}
                        >
                          {(currentItems) => (
                            <strong className="tabular-nums">
                              {purchaseAmount(estimateTotal(currentItems))}
                            </strong>
                          )}
                        </form.Subscribe>
                      </TableCell>
                      <TableCell />
                    </TableRow>
                  </TableFooter>
                </Table>
              )}
            </section>
          );
        }}
      </form.Field>
      <form.AppField name="notes">
        {(field) => (
          <field.TextField disabled={saving} label="Notas" maxLength={2000} />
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
