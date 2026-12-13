import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredientSupplierArchiveSchema } from "@suni/db/validation/ingredient-suppliers";
import { and, eq, inArray } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import {
  activeIngredientIdsSql,
  activeSupplierIdsSql,
  archivedValue,
} from "../../util/status";

export const setArchived = protectedProcedure
  .route({ method: "POST", path: "/{id}/archived" })
  .input(ingredientSupplierArchiveSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { ingredient: ["archive"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    const [updated] = await context.db
      .update(ingredientSupplier)
      .set({
        archived: archivedValue(ingredientSupplier.archived, input.archived),
        modifiedBy: userId,
      })
      // An archived ingredient or supplier wins: the offer status cannot change under it.
      .where(
        and(
          eq(ingredientSupplier.id, input.id),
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
          "La oferta no existe, o su ingrediente o su proveedor están archivados",
      });
    }

    return updated;
  });
