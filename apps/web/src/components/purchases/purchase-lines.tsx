import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { Button } from "@suni/ui/components/button";
import { Store, Trash2 } from "lucide-react";

import { IngredientImage } from "@/components/ingredients/ingredient-image";

import type { Line, SupplierGroup } from "./group-by-supplier";
import {
  estimatePurchaseTotal,
  purchaseAmount,
  purchaseItemCount,
} from "./purchase-display";
import type { PurchaseFormApi } from "./purchase-form-api";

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

function LineName({ name, line }: { name: string; line: Line }) {
  const unit = line.info ? DISPLAY_UNITS[line.info.unit] : "";

  return (
    <div className="col-span-2 flex min-w-0 items-center gap-3 sm:col-span-1 sm:min-h-9">
      <IngredientImage
        alt=""
        className="size-9 rounded-md"
        src={line.info?.imageUrl ?? ""}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{name}</p>
        {unit ? (
          <p className="text-muted-foreground text-xs">Por {unit}</p>
        ) : null}
      </div>
    </div>
  );
}

interface PurchaseLineGroupProps {
  form: PurchaseFormApi;
  group: SupplierGroup;
  saving: boolean;
  onRemove: (index: number) => void;
}

export function PurchaseLineGroup({
  form,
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
              <LineName line={line} name={name} />
              <div className={FIELD_CELL}>
                <form.AppField name={`items[${index}].quantity`}>
                  {(field) => (
                    <field.TextField
                      aria-label={`Cantidad de ${name} de ${group.name} (${unit})`}
                      disabled={saving}
                      inputMode="decimal"
                      label="Cantidad"
                      required
                      suffix={unit}
                    />
                  )}
                </form.AppField>
              </div>
              <div className={`col-span-2 sm:col-span-1 ${FIELD_CELL}`}>
                <form.AppField name={`items[${index}].unitPrice`}>
                  {(field) => (
                    <field.TextField
                      aria-label={`Precio de ${name} de ${group.name} por ${unit} (MXN)`}
                      disabled={saving}
                      inputMode="decimal"
                      label="Precio unitario"
                      prefix="$"
                      required
                    />
                  )}
                </form.AppField>
              </div>
              <p className="col-span-3 flex items-center justify-between text-sm font-medium tabular-nums sm:col-span-1 sm:min-h-9 sm:justify-end">
                <span className="text-muted-foreground text-xs font-normal sm:sr-only">
                  Importe
                </span>
                <form.Subscribe selector={(state) => state.values.items[index]}>
                  {(item) =>
                    purchaseAmount(item ? estimatePurchaseTotal([item]) : null)
                  }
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
              {purchaseAmount(estimatePurchaseTotal(groupItems))}
            </span>
          </p>
        )}
      </form.Subscribe>
    </section>
  );
}
