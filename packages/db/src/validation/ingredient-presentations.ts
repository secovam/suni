import { z } from "zod";

import { DISPLAY_UNITS } from "../schema/ingredient-enums";
import type { IngredientUnit } from "../schema/ingredient-enums";
import { ID_LENGTH } from "./ids";
import { ingredientIdSchema } from "./ingredients";
import { supplierIdSchema } from "./suppliers";
import { quantityField } from "./units";

const presentationId = z.string().length(ID_LENGTH, "Presentación no válida");

export const ingredientPresentationSchema = z.object({
  ingredientId: ingredientIdSchema.shape.id,
  supplierId: supplierIdSchema.shape.id,
  name: z
    .string()
    .trim()
    .min(1, "Indica el nombre")
    .max(120, "Máximo 120 caracteres"),
  content: quantityField,
  price: z
    .string()
    .trim()
    .regex(
      /^\d{1,10}(?:[.,]\d{1,2})?$/u,
      "Indica un precio de hasta dos decimales"
    )
    .transform((value) => value.replace(",", ".")),
});

export const ingredientPresentationUpdateSchema = ingredientPresentationSchema
  .omit({ ingredientId: true })
  .extend({ id: presentationId });

export const ingredientPresentationArchiveSchema = z.object({
  id: presentationId,
  archived: z.boolean(),
});

const contentFormatter = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 3,
});

export function presentationLabel(
  { name, content }: { name: string; content: string },
  unit: IngredientUnit
) {
  return `${name} · ${contentFormatter.format(Number(content))} ${DISPLAY_UNITS[unit]}`;
}
