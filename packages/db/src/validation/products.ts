import { z } from "zod";

import { ID_LENGTH } from "./ids";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre del producto es requerido")
    .max(254, "Máximo 254 caracteres"),
});

export const productIdSchema = z.object({
  id: z.string().length(ID_LENGTH, "Identificador de producto inválido"),
});

export const productListSchema = z.object({
  status: z.enum(["active", "archived", "all"]).default("active"),
});

export const productUpdateSchema = productSchema.extend({
  ...productIdSchema.shape,
});

export const productArchiveSchema = productIdSchema.extend({
  archived: z.boolean(),
});
