import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredientPriceHistory } from "@suni/db/schema/ingredient-price-history";
import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredient } from "@suni/db/schema/ingredients";
import { supplier } from "@suni/db/schema/suppliers";
import { ingredientIdSchema } from "@suni/db/validation/ingredients";
import { eq } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const priceHistory = protectedProcedure
  .meta({ permissions: { ingredient: ["read"] } })
  .route({ method: "GET", path: "/{id}/price-history" })
  .input(ingredientIdSchema)
  .handler(async ({ input, context, errors }) => {
    const [record] = await context.db
      .select({ id: ingredient.id })
      .from(ingredient)
      .where(eq(ingredient.id, input.id));

    if (!record) {
      throw errors.NOT_FOUND({ message: "El ingrediente no existe" });
    }

    const entries = await context.db
      .select({
        offerId: ingredientPriceHistory.offerId,
        presentationId: ingredientPresentation.id,
        price: ingredientPriceHistory.price,
        content: ingredientPriceHistory.content,
        changedAt: ingredientPriceHistory.changedAt,
        supplierName: supplier.name,
        supplierArchived: supplier.archived,
        offerArchived: ingredientSupplier.archived,
        presentationArchived: ingredientPresentation.archived,
      })
      .from(ingredientPriceHistory)
      .leftJoin(
        ingredientSupplier,
        eq(ingredientSupplier.id, ingredientPriceHistory.offerId)
      )
      .leftJoin(supplier, eq(supplier.id, ingredientSupplier.supplierId))
      .innerJoin(
        ingredientPresentation,
        eq(ingredientPresentation.id, ingredientPriceHistory.presentationId)
      )
      .where(eq(ingredientPriceHistory.ingredientId, input.id))
      .orderBy(ingredientPriceHistory.changedAt, ingredientPriceHistory.id);

    return { entries };
  });
