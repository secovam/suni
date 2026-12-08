import type { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";

import type { PurchaseItem } from "./purchase-form-api";

export interface LineInfo {
  ingredientId: string;
  name: string;
  unit: keyof typeof DISPLAY_UNITS;
  imageUrl: string;
  supplier: { id: string; name: string };
}

export interface Line {
  index: number;
  offerId: string;
  info: LineInfo | undefined;
}

export interface SupplierGroup {
  id: string;
  name: string;
  lines: Line[];
}

/** Keeps each line's form index so fields stay bound after grouping. */
export function groupBySupplier(
  items: PurchaseItem[],
  lookup: (offerId: string) => LineInfo | undefined
): SupplierGroup[] {
  const groups = new Map<string, { name: string; lines: Line[] }>();

  for (const [index, { offerId }] of items.entries()) {
    const info = lookup(offerId);
    const key = info?.supplier.id ?? "unknown";

    const group = groups.get(key) ?? {
      name: info?.supplier.name ?? "Proveedor no disponible",
      lines: [],
    };

    group.lines.push({ index, offerId, info });
    groups.set(key, group);
  }

  return [...groups.entries()].map(([id, group]) => ({ id, ...group }));
}
