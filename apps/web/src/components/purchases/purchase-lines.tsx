import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { Button } from "@suni/ui/components/button";
import { Store, Trash2 } from "lucide-react";

import { formatIngredientPrice } from "@/components/ingredients/format-ingredient-price";
import { IngredientImage } from "@/components/ingredients/ingredient-image";

import type { Line, SupplierGroup } from "./group-by-supplier";
import { purchaseAmount, purchaseItemCount } from "./purchase-display";
import type { PurchaseFormApi, PurchaseItem } from "./purchase-form-api";
import { PurchasePresentationSelect } from "./purchase-presentation-select";

// Shared by the column header and each line on wide screens.
const LINE_GRID =
  "sm:grid sm:grid-cols-[minmax(0,1fr)_7.5rem_9rem_7rem_2.25rem] sm:items-start sm:gap-3";

// Labels show above the inputs on phones; on wide screens the column header names them.
const FIELD_CELL = "sm:[&_label]:sr-only sm:[&_[role=alert]]:text-xs";

export function PurchaseLineHeader() {
  return (
    <div
      aria-hidden
      className={`text-muted-foreground bg-muted/40 hidden border-b px-4 py-2 text-xs font-medium sm:px-5 ${LINE_GRID}`}
    >
      <span>Ingrediente</span>
      <span>Cantidad</span>
      <span>Precio unitario</span>
      <span className="text-right">Importe</span>
      <span />
    </div>
  );
}

function LineName({
  name,
  line,
  form,
  saving,
}: {
  name: string;
  line: Line;
  form: PurchaseFormApi;
  saving: boolean;
}) {
  const unit = line.info ? DISPLAY_UNITS[line.info.unit] : "";

  const { info, presentationId, index } = line;
  const supply = info?.supply;

  const unavailableLabel = presentationId
    ? info?.presentationLabel || undefined
    : undefined;

  return (
    <div className="col-span-2 flex min-w-0 items-center gap-3 sm:col-span-1 sm:min-h-9">
      <IngredientImage
        alt=""
        className="size-9 rounded-md"
        src={line.info?.imageUrl ?? ""}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{name}</p>
        {supply &&
        (supply.ingredient.presentations.length > 0 || presentationId) ? (
          <PurchasePresentationSelect
            supply={supply}
            value={presentationId}
            unavailableLabel={unavailableLabel}
            disabled={saving}
            onChange={(value) =>
              form.setFieldValue(`items[${index}].presentationId`, value)
            }
          />
        ) : (
          <p className="text-muted-foreground text-xs">
            {info?.presentationLabel || unit}
          </p>
        )}
      </div>
    </div>
  );
}

interface PurchaseLineGroupProps {
  form: PurchaseFormApi;
  estimate: (items: PurchaseItem[]) => string | null;
  group: SupplierGroup;
  saving: boolean;
  onRemove: (index: number) => void;
}

export function PurchaseLineGroup({
  form,
  estimate,
  group,
  saving,
  onRemove,
}: PurchaseLineGroupProps) {
  return (
    <section
      aria-label={`Partidas de ${group.name}`}
      className="border-b last:border-b-0"
    >
      <header className="flex items-center justify-between gap-3 px-4 pt-4 pb-1 sm:px-5">
        <h3 className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <Store
            aria-hidden
            className="text-muted-foreground size-4 shrink-0"
          />
          <span className="truncate">{group.name}</span>
        </h3>
        <span className="text-muted-foreground shrink-0 text-xs">
          {purchaseItemCount(group.lines.length)}
        </span>
      </header>
      <ul className="divide-y divide-dashed">
        {group.lines.map((line) => {
          const { index, info } = line;
          const name = info?.name ?? "Ingrediente no disponible";
          const unit = info ? DISPLAY_UNITS[info.unit] : "";

          return (
            <li
              className={`grid grid-cols-[1fr_1fr_auto] gap-x-3 gap-y-2 px-4 py-3 sm:px-5 ${LINE_GRID}`}
              key={line.offerId}
            >
              <LineName form={form} line={line} name={name} saving={saving} />
              <div className={FIELD_CELL}>
                <form.AppField name={`items[${index}].quantity`}>
                  {(field) => (
                    <field.TextField
                      aria-label={`Cantidad de ${name} de ${group.name} (${unit})`}
                      disabled={saving}
                      type="number"
                      min={line.presentationId ? 1 : 0.001}
                      step={line.presentationId ? 1 : "any"}
                      label="Cantidad"
                      required
                      suffix={unit}
                    />
                  )}
                </form.AppField>
              </div>
              <p className="col-span-2 text-sm tabular-nums sm:col-span-1 sm:min-h-9">
                {info ? formatIngredientPrice(info) : "Sin precio"}
              </p>
              <p className="col-span-3 flex items-center justify-between text-sm font-medium tabular-nums sm:col-span-1 sm:min-h-9 sm:justify-end">
                <span className="text-muted-foreground text-xs font-normal sm:sr-only">
                  Importe
                </span>
                <form.Subscribe selector={(state) => state.values.items[index]}>
                  {(item) => purchaseAmount(item ? estimate([item]) : null)}
                </form.Subscribe>
              </p>
              <div className="col-start-3 row-start-1 flex items-center justify-end sm:col-auto sm:row-auto sm:min-h-9">
                <Button
                  aria-label={`Quitar ${name} de ${group.name}`}
                  disabled={saving}
                  onClick={() => onRemove(index)}
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  <Trash2 aria-hidden />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <form.Subscribe
        selector={(state) =>
          group.lines.flatMap(({ index }) => state.values.items[index] ?? [])
        }
      >
        {(groupItems) => (
          <p className="bg-muted/30 flex items-baseline justify-end gap-3 px-4 py-2 text-sm sm:px-5">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium tabular-nums">
              {purchaseAmount(estimate(groupItems))}
            </span>
          </p>
        )}
      </form.Subscribe>
    </section>
  );
}
