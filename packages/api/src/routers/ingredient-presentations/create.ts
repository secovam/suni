import { ORPCError } from "@orpc/server";
import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredientPriceHistory } from "@suni/db/schema/ingredient-price-history";
import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientPresentationSchema } from "@suni/db/validation/ingredient-presentations";
import { isWholeNumber } from "@suni/db/validation/units";
import { and, eq, isNull } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { resolvePresentationOffer } from "./resolve-offer";

export const create = protectedProcedure
  .meta({ permissions: { ingredient: ["create"] } })
  .route({ method: "POST", path: "/" })
  .input(ingredientPresentationSchema)
  .handler(({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    return context.db.transaction(async (tx) => {
      const { supplierId, ...fields } = input;

      const [parent] = await tx
        .select({ id: ingredient.id, unit: ingredient.unit })
        .from(ingredient)
        .where(
          and(
            eq(ingredient.id, input.ingredientId),
            isNull(ingredient.archived)
          )
        )
        .for("share");

      if (!parent) {
        throw errors.NOT_FOUND({
          message: "El ingrediente no existe o está archivado",
        });
      }

      if (parent.unit === "piece" && !isWholeNumber(input.content)) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Indica un número entero de piezas",
        });
      }

      const offerId = await resolvePresentationOffer(
        tx,
        parent.id,
        supplierId,
        userId
      );

      const [created] = await tx
        .insert(ingredientPresentation)
        .values({ ...fields, offerId, modifiedBy: userId })
        .onConflictDoNothing()
        .returning({ id: ingredientPresentation.id });

      if (!created) {
        throw new ORPCError("CONFLICT", {
          message: "Ya existe una presentación con ese nombre",
        });
      }

      await tx.insert(ingredientPriceHistory).values({
        ingredientId: input.ingredientId,
        offerId,
        presentationId: created.id,
        content: input.content,
        price: input.price,
        modifiedBy: userId,
      });

      return created;
    });
  });
