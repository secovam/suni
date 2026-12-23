import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredientPresentationArchiveSchema } from "@suni/db/validation/ingredient-presentations";
import { and, eq, inArray, isNull, or } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import {
  activeIngredientIdsSql,
  activeSupplierIdsSql,
  archivedValue,
} from "../../util/status";

export const setArchived = protectedProcedure
  .meta({ permissions: { ingredient: ["archive"] } })
  .route({ method: "POST", path: "/{id}/archived" })
  .input(ingredientPresentationArchiveSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const activeOffers = context.db
      .select({ id: ingredientSupplier.id })
      .from(ingredientSupplier)
      .where(
        and(
          isNull(ingredientSupplier.archived),
          inArray(
            ingredientSupplier.supplierId,
            activeSupplierIdsSql(context.db)
          )
        )
      );

    const [updated] = await context.db
      .update(ingredientPresentation)
      .set({
        archived: archivedValue(
          ingredientPresentation.archived,
          input.archived
        ),
        modifiedBy: userId,
      })
      .where(
        and(
          eq(ingredientPresentation.id, input.id),
          inArray(
            ingredientPresentation.ingredientId,
            activeIngredientIdsSql(context.db)
          ),
          input.archived
            ? undefined
            : or(
                isNull(ingredientPresentation.offerId),
                inArray(ingredientPresentation.offerId, activeOffers)
              )
        )
      )
      .returning({ id: ingredientPresentation.id });

    if (!updated) {
      throw errors.NOT_FOUND({
        message:
          "La presentación no existe o su ingrediente o proveedor está archivado",
      });
    }

    return updated;
  });
