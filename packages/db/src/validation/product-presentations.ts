import { z } from "zod";

import { PRODUCT_UNITS } from "../schema/product-enums";
import { ID_LENGTH } from "./ids";
import { productIdSchema } from "./products";
import { isWholeNumber, quantityField } from "./units";

const presentationId = z.string().length(ID_LENGTH, "Presentación inválida");

const presentationFields = z.object({
  productId: productIdSchema.shape.id,
  name: z
    .string()
    .trim()
    .min(1, "Indica el nombre")
    .max(120, "Máximo 120 caracteres"),
  content: quantityField,
  unit: z.enum(PRODUCT_UNITS, "Selecciona una unidad"),
  imageUrl: z
    .string()
    .trim()
    .max(2048, "Máximo 2048 caracteres")
    .pipe(
      z.union([
        z.literal(""),
        z.url({
          error: "La imagen debe tener una URL HTTP o HTTPS válida",
          protocol: /^https?$/u,
        }),
      ])
    ),
  price: z
    .string()
    .trim()
    .regex(
      /^\d{1,10}(?:[.,]\d{1,2})?$/u,
      "Indica un precio de hasta dos decimales"
    )
    .transform((value) => value.replace(",", ".")),
});

// Zod forbids `.omit` on refined objects, so both schemas refine the shared fields.
function wholePieces({ unit, content }: { unit: string; content: string }) {
  return unit !== "piece" || isWholeNumber(content);
}

const wholePiecesError = {
  error: "Indica un número entero de piezas",
  path: ["content"],
};

export const productPresentationSchema = presentationFields.refine(
  wholePieces,
  wholePiecesError
);

export const productPresentationUpdateSchema = presentationFields
  .omit({ productId: true })
  .extend({ id: presentationId })
  .refine(wholePieces, wholePiecesError);

export const productPresentationArchiveSchema = z.object({
  id: presentationId,
  archived: z.boolean(),
});
