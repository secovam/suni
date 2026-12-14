import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientArchiveSchema } from "@suni/db/validation/ingredients";
import { eq } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { archivedValue } from "../../util/status";

export const setArchived = protectedProcedure
  .meta({ permissions: { ingredient: ["archive"] } })
  .route({ method: "POST", path: "/{id}/archived" })
  .input(ingredientArchiveSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const [updated] = await context.db
      .update(ingredient)
      .set({
        archived: archivedValue(ingredient.archived, input.archived),
        modifiedBy: userId,
      })
      .where(eq(ingredient.id, input.id))
      .returning({ id: ingredient.id });

    if (!updated) {
      throw errors.NOT_FOUND({ message: "El ingrediente no existe" });
    }

    return updated;
  });
