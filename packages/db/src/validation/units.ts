import { z } from "zod";

const BASE_UNITS_PER_DISPLAY_UNIT = 1000n;

const QUANTITY_SCALE = 3;

const PRICE_SCALE = 6;

const DISPLAY_PRICE_SCALE = 2;

const TRAILING_ZEROS = /\.?0+$/u;

function scaledInteger(value: string, scale: number) {
  const [whole, fraction = ""] = value.split(".");

  return BigInt(whole + fraction.padEnd(scale, "0"));
}

function formatScaled(value: bigint, scale: number) {
  const digits = value.toString().padStart(scale + 1, "0");

  return `${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

// Quantities and prices cross the wire as strings, so the x1000 conversion
// between display units (kg, L) and base units (g, ml) never touches floats.

function toBaseQuantity(display: string) {
  return scaledInteger(display, QUANTITY_SCALE).toString();
}

function toBasePrice(display: string) {
  const perBaseUnit =
    (scaledInteger(display, DISPLAY_PRICE_SCALE) * 10n ** BigInt(PRICE_SCALE)) /
    (10n ** BigInt(DISPLAY_PRICE_SCALE) * BASE_UNITS_PER_DISPLAY_UNIT);

  return formatScaled(perBaseUnit, PRICE_SCALE);
}

export function fromBaseQuantity(base: string) {
  const milliBase = scaledInteger(base, QUANTITY_SCALE);

  return formatScaled(milliBase, QUANTITY_SCALE * 2).replace(
    TRAILING_ZEROS,
    ""
  );
}

export function fromBasePrice(base: string) {
  const perDisplayUnit =
    scaledInteger(base, PRICE_SCALE) * BASE_UNITS_PER_DISPLAY_UNIT;

  const divisor = 10n ** BigInt(PRICE_SCALE - DISPLAY_PRICE_SCALE);
  const cents = (perDisplayUnit + divisor / 2n) / divisor;

  return formatScaled(cents, DISPLAY_PRICE_SCALE);
}

function lineCents(quantity: string, unitPrice: string) {
  const product =
    scaledInteger(quantity, QUANTITY_SCALE) *
    scaledInteger(unitPrice, PRICE_SCALE);

  const divisor = 10n ** BigInt(QUANTITY_SCALE + PRICE_SCALE - 2);

  return (product + divisor / 2n) / divisor;
}

export interface PricedLine {
  quantity: string;
  unitPrice: string | null;
}

// Null when a line has no price yet, so a partial sum never passes as a total.
export function linesCents(lines: readonly PricedLine[]) {
  let total = 0n;

  for (const { quantity, unitPrice } of lines) {
    if (unitPrice === null) {
      return null;
    }

    total += lineCents(quantity, unitPrice);
  }

  return total;
}

export function formatCents(cents: bigint | null) {
  return cents === null ? null : formatScaled(cents, DISPLAY_PRICE_SCALE);
}

// Forms enter kg/L and the schema outputs g/ml. Parsing is not idempotent:
// send the raw form values to the API, never a parsed result.
// 8 integer digits of kg become 11 of g, the most numeric(14,3) holds.
export const quantityField = z
  .string()
  .trim()
  .regex(
    /^\d{1,8}(?:[.,]\d{1,3})?$/u,
    "Ingresa una cantidad con hasta 8 dígitos enteros y 3 decimales"
  )
  .transform((value) => value.replace(",", "."))
  .refine((value) => Number(value) > 0, "La cantidad debe ser mayor que cero")
  .transform(toBaseQuantity);

export const pricePerUnitField = z
  .union([
    z
      .string()
      .trim()
      .regex(
        /^(?:\d{1,10}(?:[.,]\d{1,2})?)?$/u,
        "Ingresa un precio sin signo, con hasta 10 enteros y 2 decimales"
      ),
    z.null(),
  ])
  .transform((value) => (value ? toBasePrice(value.replace(",", ".")) : null))
  .default(null);
