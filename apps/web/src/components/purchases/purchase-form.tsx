import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  PURCHASE_MAX_ITEMS,
  purchaseSaveSchema,
  purchaseLineKey,
} from "@suni/db/validation/purchase-orders";
import { fromBaseQuantity } from "@suni/db/validation/units";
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
import { estimatePurchaseTotal } from "./purchase-display";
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
            purchaseLineKey(item),
            {
              ingredientId: item.ingredientId,
              name: item.ingredientName,
              unit: item.unit,
              price: item.unitPrice,
              presentationLabel: item.presentationLabel,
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

export function PurchaseForm({ draft }: { draft?: Purchase }) {
  const navigate = useNavigate();
  const create = useCreatePurchase();
  const update = useUpdatePurchase();
  const saving = create.isPending || update.isPending;
  const catalog = useListIngredientSuppliers({ status: "active" });
  const [catalogOpen, setCatalogOpen] = useState(false);

  const byId = new Map((catalog.data ?? []).map((offer) => [offer.id, offer]));
  const { snapshots, defaultValues } = preparePurchaseDraft(draft);

  function lookup(item: PurchaseItem): LineInfo | undefined {
    const supply = byId.get(item.offerId);
    const snapshot = snapshots.get(purchaseLineKey(item));

    if (!supply) {
      return snapshot ? { ...snapshot, price: null } : undefined;
    }

    const { ingredient, supplier } = supply;

    const presentation = ingredient.presentations.find(
      ({ id }) => id === item.presentationId
    );

    const live = {
      ingredientId: ingredient.id,
      name: ingredient.name,
      imageUrl: ingredient.imageUrl,
      supplier,
      supply,
    };

    if (item.presentationId && !presentation) {
      return {
        ...live,
        unit: "piece",
        price: snapshot?.price ?? null,
        presentationLabel: snapshot?.presentationLabel ?? "Presentación",
      };
    }

    return {
      ...live,
      unit: presentation ? "piece" : ingredient.unit,
      price: presentation?.price ?? supply.price,
      presentationLabel: "",
    };
  }

  function supplierCount(items: PurchaseItem[]) {
    return new Set(
      items.flatMap((item) => {
        const line = lookup(item);

        return line ? [line.supplier.id] : [];
      })
    ).size;
  }

  function estimate(items: PurchaseItem[]) {
    return estimatePurchaseTotal(items, lookup);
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

          const selected = new Map(
            items.map(({ offerId, presentationId }) => [
              offerId,
              presentationId ?? "",
            ])
          );

          const taken = new Map(
            items.flatMap((item) => {
              const info = lookup(item);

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
                  onAdd={(offer, presentationId) =>
                    lines.pushValue({
                      offerId: offer.id,
                      quantity: "1",
                      presentationId,
                    })
                  }
                  query={catalog}
                  selected={selected}
                  taken={taken}
                />
              </div>
              {catalog.isError ? (
                <div className="flex items-center justify-between gap-3 border-b px-4 py-2 sm:px-5">
                  <p className="text-destructive text-sm" role="alert">
                    No se pudieron cargar los precios actuales del catálogo.
                  </p>
                  <Button
                    onClick={() => catalog.refetch()}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Reintentar
                  </Button>
                </div>
              ) : null}
              {items.length === 0 ? (
                <EmptyPurchaseItems onBrowse={() => setCatalogOpen(true)} />
              ) : (
                <>
                  <PurchaseLineHeader />
                  {groupBySupplier(items, lookup).map((group) => (
                    <PurchaseLineGroup
                      estimate={estimate}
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
        estimate={estimate}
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
