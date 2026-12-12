import { z } from "zod";

import { INGREDIENT_UNITS } from "../schema/ingredient-enums";
import { ID_LENGTH } from "./ids";
import { ingredientIdSchema } from "./ingredients";
import { supplierIdSchema } from "./suppliers";
import { pricePerUnitField } from "./units";

export const ingredientSupplierIdSchema = z.object({
  id: z.string().length(ID_LENGTH, "Identificador de oferta no válido"),
});

export const ingredientSupplierSchema = z.object({
  ingredientId: ingredientIdSchema.shape.id,
  supplierId: supplierIdSchema.shape.id,
  expectedUnit: z.enum(INGREDIENT_UNITS, "Unidad de medida no válida"),
  price: pricePerUnitField,
});

export const ingredientSupplierUpdateSchema = ingredientSupplierIdSchema.extend(
  { price: pricePerUnitField.removeDefault() }
);

export const ingredientSupplierArchiveSchema =
  ingredientSupplierIdSchema.extend({ archived: z.boolean() });

export const ingredientSupplierListSchema = z.object({
  status: z.enum(["active", "archived", "all"]).default("active"),
  ingredientId: ingredientIdSchema.shape.id.optional(),
  supplierId: supplierIdSchema.shape.id.optional(),
});
