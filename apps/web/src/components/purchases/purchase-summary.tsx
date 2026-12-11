import { PURCHASE_NOTES_MAX_LENGTH } from "@suni/db/validation/purchase-orders";
import { Button } from "@suni/ui/components/button";

import { purchaseAmount, purchaseItemCount } from "./purchase-display";
import type {
  PurchaseFormApi,
  PurchaseItem,
  SaveStatus,
} from "./purchase-form-api";

function orderCount(count: number) {
  return count === 1 ? "1 orden" : `${count} órdenes`;
}

function PurchaseFormActions({
  count,
  saving,
  onSubmit,
  className,
}: {
  count: number;
  saving: boolean;
  onSubmit: (status: SaveStatus) => void;
  className: string;
}) {
  const disabled = saving || count === 0;

  return (
    <div className={className}>
      <Button
        className="grow"
        disabled={disabled}
        onClick={() => onSubmit("generated")}
        type="button"
      >
        {saving ? "Guardando…" : "Generar orden"}
      </Button>
      <Button
        className="grow"
        disabled={disabled}
        onClick={() => onSubmit("draft")}
        type="button"
        variant="outline"
      >
        Guardar borrador
      </Button>
    </div>
  );
}

/** The side card on wide screens, plus a sticky total and actions on phones. */
interface PurchaseSummaryProps {
  form: PurchaseFormApi;
  estimate: (items: PurchaseItem[]) => string | null;
  saving: boolean;
  onSubmit: (status: SaveStatus) => void;
  supplierCount: (items: PurchaseItem[]) => number;
}

export function PurchaseSummary({
  form,
  estimate,
  saving,
  onSubmit,
  supplierCount,
}: PurchaseSummaryProps) {
  return (
    <>
      <aside
        aria-label="Resumen de la compra"
        className="bg-card flex flex-col gap-5 rounded-xl border p-4 shadow-xs sm:p-5 lg:sticky lg:top-4"
      >
        <h2 className="text-sm font-semibold">Resumen</h2>
        <form.Subscribe selector={(state) => state.values.items}>
          {(items) => (
            <dl className="space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Partidas</dt>
                <dd className="tabular-nums">{items.length}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Órdenes por generar</dt>
                <dd className="tabular-nums">{supplierCount(items)}</dd>
              </div>
            </dl>
          )}
        </form.Subscribe>
        <form.AppField name="notes">
          {(field) => (
            <field.TextField
              disabled={saving}
              hint="Se incluyen en cada orden."
              label="Notas"
              maxLength={PURCHASE_NOTES_MAX_LENGTH}
              placeholder="Instrucciones para los proveedores"
            />
          )}
        </form.AppField>
        <form.Subscribe selector={(state) => state.values.items}>
          {(items) => (
            <div className="space-y-1 border-t pt-4">
              <p className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium">Total estimado</span>
                <span className="text-xl font-semibold tabular-nums">
                  {purchaseAmount(estimate(items))}
                </span>
              </p>
              <p className="text-muted-foreground text-sm text-pretty">
                {items.length === 0
                  ? "Agrega al menos una partida para guardar."
                  : `Se genera una orden por proveedor (${orderCount(supplierCount(items))}).`}
              </p>
            </div>
          )}
        </form.Subscribe>
        <form.Subscribe selector={(state) => state.values.items.length}>
          {(count) => (
            <PurchaseFormActions
              className="hidden flex-col gap-2 lg:flex"
              count={count}
              onSubmit={onSubmit}
              saving={saving}
            />
          )}
        </form.Subscribe>
      </aside>
      <form.Subscribe selector={(state) => state.values.items}>
        {(items) =>
          items.length === 0 ? null : (
            <div className="bg-card/95 sticky bottom-0 z-10 -mx-1 flex flex-col gap-3 rounded-xl border p-3 shadow-lg backdrop-blur lg:hidden">
              <div className="flex items-baseline justify-between gap-3 px-1">
                <p className="flex flex-col">
                  <span className="text-sm font-medium">Total estimado</span>
                  <span className="text-muted-foreground text-xs">
                    {purchaseItemCount(items.length)} ·{" "}
                    {orderCount(supplierCount(items))}
                  </span>
                </p>
                <span className="text-lg font-semibold tabular-nums">
                  {purchaseAmount(estimate(items))}
                </span>
              </div>
              <PurchaseFormActions
                className="flex gap-2"
                count={items.length}
                onSubmit={onSubmit}
                saving={saving}
              />
            </div>
          )
        }
      </form.Subscribe>
    </>
  );
}
