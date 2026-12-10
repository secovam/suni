import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { fromBasePrice, fromBaseQuantity } from "@suni/db/validation/units";

import { formatMxn } from "@/utils/format-money";

type Unit = AppRouterOutputs["ingredients"]["get"]["unit"];

const quantityFormat = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 3,
});

// Prices and quantities are stored per g or ml and shown per kg or L.
// Pieces use the same unit for storage and display.
export function formatIngredientPrice({
  price,
  unit,
}: {
  price: string | null;
  unit: Unit;
}) {
  return price === null
    ? "Sin precio"
    : `${formatMxn(fromBasePrice(price, unit))} MXN / ${DISPLAY_UNITS[unit]}`;
}

export function formatIngredientQuantity(quantity: string, unit: Unit) {
  return `${quantityFormat.format(Number(fromBaseQuantity(quantity, unit)))} ${DISPLAY_UNITS[unit]}`;
}

// Stored prices always carry six decimals, so comparing them as integers is exact.
export function lowestPrice(offers: readonly { price: string | null }[]) {
  let lowest: string | null = null;

  for (const { price } of offers) {
    if (
      price !== null &&
      (lowest === null ||
        BigInt(price.replace(".", "")) < BigInt(lowest.replace(".", "")))
    ) {
      lowest = price;
    }
  }

  return lowest;
}

export function supplierCount(count: number) {
  if (count === 0) {
    return "Sin proveedores";
  }

  return count === 1 ? "1 proveedor" : `${count} proveedores`;
}
