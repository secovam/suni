import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientSupplierUpdateSchema } from "@suni/db/validation/ingredient-suppliers";
import { toBasePrice } from "@suni/db/validation/units";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";

import { adminProcedure } from "../../index";
import { activeSupplierIdsSql } from "../../util/status";

export const update = adminProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(ingredientSupplierUpdateSchema)
  .handler(async ({ input, context, errors }) => {
    const [updated] = await context.db
      .update(ingredientSupplier)
      .set({
        price: sql`case when ${ingredient.unit} = 'piece'
          then ${toBasePrice(input.price, "piece")}::numeric
          else ${toBasePrice(input.price, "g")}::numeric end`,
        modifiedBy: context.userId,
      })
      .from(ingredient)
      .where(
        and(
          eq(ingredientSupplier.id, input.id),
          isNull(ingredientSupplier.archived),
          eq(ingredientSupplier.ingredientId, ingredient.id),
          isNull(ingredient.archived),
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
