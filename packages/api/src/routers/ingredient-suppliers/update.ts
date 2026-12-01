import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredientSupplierUpdateSchema } from "@suni/db/validation/ingredient-suppliers";
import { and, eq, inArray, isNull } from "drizzle-orm";

import { adminProcedure } from "../../index";
import {
  activeIngredientIdsSql,
  activeSupplierIdsSql,
} from "../../util/status";

export const update = adminProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(ingredientSupplierUpdateSchema)
  .handler(async ({ input, context, errors }) => {
    const [updated] = await context.db
      .update(ingredientSupplier)
      .set({ price: input.price, modifiedBy: context.userId })
      .where(
        and(
          eq(ingredientSupplier.id, input.id),
          isNull(ingredientSupplier.archived),
          inArray(
            ingredientSupplier.ingredientId,
            activeIngredientIdsSql(context.db)
          ),
          inArray(
            ingredientSupplier.supplierId,
            activeSupplierIdsSql(context.db)
          )
        )
      )
      .returning({ id: ingredientSupplier.id });

    if (!updated) {
      throw errors.NOT_FOUND({
        message:
          "La oferta no existe, o ella, su ingrediente o su proveedor están archivados",
      });
    }

    return updated;
  });
