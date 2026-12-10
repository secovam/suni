import { z } from "zod";

import { PRODUCT_UNITS } from "../schema/product-enums";
import { ID_LENGTH } from "./ids";
import { productIdSchema } from "./products";
import { quantityField } from "./units";

const presentationId = z.string().length(ID_LENGTH, "Presentación inválida");

export const productPresentationSchema = z.object({
  productId: productIdSchema.shape.id,
  name: z.string().trim().min(1, "Indica el nombre").max(120),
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

export const productPresentationUpdateSchema = productPresentationSchema
  .omit({ productId: true })
  .extend({ id: presentationId });

export const productPresentationArchiveSchema = z.object({
  id: presentationId,
  archived: z.boolean(),
});
