import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredientPresentationArchiveSchema } from "@suni/db/validation/ingredient-presentations";
import { and, eq, inArray } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { activeIngredientIdsSql, archivedValue } from "../../util/status";

export const setArchived = protectedProcedure
  .meta({ permissions: { ingredient: ["archive"] } })
  .route({ method: "POST", path: "/{id}/archived" })
  .input(ingredientPresentationArchiveSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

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
          )
        )
      )
      .returning({ id: ingredientPresentation.id });

    if (!updated) {
      throw errors.NOT_FOUND({
        message: "La presentación no existe o su ingrediente está archivado",
      });
    }

    return updated;
  });
