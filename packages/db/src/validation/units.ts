import { z } from "zod";

import type { IngredientUnit } from "../schema/ingredient-enums";

const BASE_UNITS_PER_DISPLAY_UNIT = 1000n;

const QUANTITY_SCALE = 3;

const PRICE_SCALE = 6;

const DISPLAY_PRICE_SCALE = 2;

const TRAILING_ZEROS = /\.?0+$/u;

const WHOLE_NUMBER = /^\d+(?:\.0+)?$/u;

export function isWholeNumber(value: string) {
  return WHOLE_NUMBER.test(value);
}

function scaledInteger(value: string, scale: number) {
  const [whole, fraction = ""] = value.split(".");

  if (value.startsWith("-") || fraction.length > scale) {
    throw new RangeError("El valor debe ser positivo y respetar la escala");
  }

  return BigInt(whole + fraction.padEnd(scale, "0"));
}

function formatScaled(value: bigint, scale: number) {
  const digits = value.toString().padStart(scale + 1, "0");

  return `${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

function unitFactor(unit: IngredientUnit) {
  return unit === "piece" ? 1n : BASE_UNITS_PER_DISPLAY_UNIT;
}

export function toBaseQuantity(display: string, unit: IngredientUnit) {
  const quantity = scaledInteger(display, QUANTITY_SCALE) * unitFactor(unit);

  return formatScaled(quantity, QUANTITY_SCALE);
}

export function toBasePrice(display: string | null, unit: IngredientUnit) {
  if (display === null) {
    return null;
  }

  const perBaseUnit =
    (scaledInteger(display, DISPLAY_PRICE_SCALE) * 10n ** BigInt(PRICE_SCALE)) /
    (10n ** BigInt(DISPLAY_PRICE_SCALE) * unitFactor(unit));

  return formatScaled(perBaseUnit, PRICE_SCALE);
}

export function fromBaseQuantity(base: string, unit: IngredientUnit) {
  const milliBase = scaledInteger(base, QUANTITY_SCALE);

  return formatScaled(
    milliBase * (BASE_UNITS_PER_DISPLAY_UNIT / unitFactor(unit)),
    QUANTITY_SCALE * 2
  ).replace(TRAILING_ZEROS, "");
}

export function fromBasePrice(base: string, unit: IngredientUnit) {
  const perDisplayUnit = scaledInteger(base, PRICE_SCALE) * unitFactor(unit);

  const divisor = 10n ** BigInt(PRICE_SCALE - DISPLAY_PRICE_SCALE);
  const cents = (perDisplayUnit + divisor / 2n) / divisor;

  return formatScaled(cents, DISPLAY_PRICE_SCALE);
}

function lineCents(quantity: string, unitPrice: string) {
  const product =
    scaledInteger(quantity, QUANTITY_SCALE) *
    scaledInteger(unitPrice, PRICE_SCALE);

  const divisor =
    10n ** BigInt(QUANTITY_SCALE + PRICE_SCALE - DISPLAY_PRICE_SCALE);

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

// Eight integer digits of kg become eleven of g, the most numeric(14,3) holds.
export const quantityField = z
  .string()
  .trim()
  .regex(
    /^\d{1,8}(?:[.,]\d{1,3})?$/u,
    "Ingresa una cantidad con hasta 8 dígitos enteros y 3 decimales"
  )
  .transform((value) => value.replace(",", "."))
  .refine((value) => Number(value) > 0, "La cantidad debe ser mayor que cero");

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
  .transform((value) => (value ? value.replace(",", ".") : null))
  .default(null);
