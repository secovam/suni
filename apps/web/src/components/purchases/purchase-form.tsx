import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  PURCHASE_MAX_ITEMS,
  purchaseSaveSchema,
} from "@suni/db/validation/purchase-orders";
import { fromBasePrice, fromBaseQuantity } from "@suni/db/validation/units";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import { useNavigate } from "@tanstack/react-router";
import { ClipboardList, Plus } from "lucide-react";
import { useState } from "react";

import { useListIngredientSuppliers } from "@/hooks/use-ingredient-suppliers";
import { useCreatePurchase, useUpdatePurchase } from "@/hooks/use-purchases";

import type { LineInfo } from "./group-by-supplier";
import { groupBySupplier } from "./group-by-supplier";
import { PurchaseCatalogSheet } from "./purchase-catalog";
import type {
  PurchaseInput,
  PurchaseItem,
  SaveStatus,
} from "./purchase-form-api";
import { usePurchaseFormApi } from "./purchase-form-api";
import { PurchaseLeaveDialog } from "./purchase-leave-dialog";
import { PurchaseLineGroup, PurchaseLineHeader } from "./purchase-lines";
import { PurchaseSummary } from "./purchase-summary";

type Purchase = AppRouterOutputs["purchases"]["get"];

const INITIAL_VALUES: PurchaseInput = { notes: "", items: [], status: "draft" };

function EmptyPurchaseItems({ onBrowse }: { onBrowse: () => void }) {
  return (
    <div className="text-muted-foreground flex flex-col items-center gap-2 px-4 py-16 text-center">
      <span className="bg-muted mb-1 rounded-full p-3">
        <ClipboardList aria-hidden className="size-6" />
      </span>
      <p className="text-foreground text-sm font-medium">
        La orden no tiene partidas
      </p>
      <p className="max-w-xs text-sm text-pretty">
        Elige ingredientes del catálogo. Cada uno trae el precio de su
        proveedor.
      </p>
      <Button className="mt-3" onClick={onBrowse} type="button">
        <Plus aria-hidden /> Agregar ingredientes
      </Button>
    </div>
  );
}

function preparePurchaseDraft(draft?: Purchase) {
  const snapshots = new Map<string, LineInfo>(
    draft?.orders.flatMap((order) =>
      order.items.map(
        (item) =>
          [
            item.offerId,
            {
              ingredientId: item.ingredientId,
              name: item.ingredientName,
              unit: item.unit,
              imageUrl: "",
              supplier: { id: order.supplierId, name: order.supplierName },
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
          order.items.map(({ offerId, quantity, unitPrice, unit }) => ({
            offerId,
            quantity: fromBaseQuantity(quantity, unit),
            unitPrice: unitPrice === null ? "" : fromBasePrice(unitPrice, unit),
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
  const [catalogOpen, setCatalogOpen] = useState(false);

  const byId = new Map<string, LineInfo>(
    (catalog.data ?? []).map(({ id, ingredient, supplier }) => [
      id,
      {
        ingredientId: ingredient.id,
        name: ingredient.name,
        unit: ingredient.unit,
        imageUrl: ingredient.imageUrl,
        supplier: { id: supplier.id, name: supplier.name },
      },
    ])
  );

  const { snapshots, defaultValues } = preparePurchaseDraft(draft);

  function lookup(offerId: string) {
    return byId.get(offerId) ?? snapshots.get(offerId);
  }

  function supplierCount(items: PurchaseItem[]) {
    return new Set(items.map(({ offerId }) => lookup(offerId)?.supplier.id))
      .size;
  }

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

  const form = usePurchaseFormApi(defaultValues, (value) =>
    persist(value, onSuccess)
  );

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
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start"
      onSubmit={(event) => {
        event.preventDefault();
        submit("draft");
      }}
    >
      <form.Field name="items" mode="array">
        {(lines) => {
          const items = lines.state.value;
          const selected = new Set(items.map(({ offerId }) => offerId));

          const taken = new Map(
            items.flatMap(({ offerId }) => {
              const info = lookup(offerId);

              return info
                ? [[info.ingredientId, info.supplier.name] as const]
                : [];
            })
          );

          return (
            <section
              aria-labelledby="purchase-order-heading"
              className="bg-card min-w-0 overflow-hidden rounded-xl border shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <h2
                    className="text-sm font-semibold"
                    id="purchase-order-heading"
                  >
                    Partidas
                  </h2>
                  <Badge variant="secondary">{items.length}</Badge>
                </div>
                <PurchaseCatalogSheet
                  disabled={items.length >= PURCHASE_MAX_ITEMS || saving}
                  onOpenChange={setCatalogOpen}
                  onRemove={(offer) =>
                    lines.removeValue(
                      items.findIndex(({ offerId }) => offerId === offer.id)
                    )
                  }
                  open={catalogOpen}
                  saving={saving}
                  onAdd={(offer) =>
                    lines.pushValue({
                      offerId: offer.id,
                      quantity: "1",
                      unitPrice:
                        offer.price === null
                          ? ""
                          : fromBasePrice(offer.price, offer.ingredient.unit),
                    })
                  }
                  query={catalog}
                  selected={selected}
                  taken={taken}
                />
              </div>
              {items.length === 0 ? (
                <EmptyPurchaseItems onBrowse={() => setCatalogOpen(true)} />
              ) : (
                <>
                  <PurchaseLineHeader />
                  {groupBySupplier(items, lookup).map((group) => (
                    <PurchaseLineGroup
                      form={form}
                      group={group}
                      key={group.id}
                      onRemove={(index) => lines.removeValue(index)}
                      saving={saving}
                    />
                  ))}
                </>
              )}
            </section>
          );
        }}
      </form.Field>
      <PurchaseSummary
        form={form}
        onSubmit={submit}
        saving={saving}
        supplierCount={supplierCount}
      />
      <PurchaseLeaveDialog
        canSave={() => form.state.values.items.length > 0}
        hasChanges={() => !form.state.isDefaultValue}
        onSave={saveAndLeave}
        saving={saving}
      />
    </form>
  );
}
