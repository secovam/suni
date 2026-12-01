import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientArchiveSchema } from "@suni/db/validation/ingredients";
import { eq } from "drizzle-orm";

import { adminProcedure } from "../../index";
import { archivedValue } from "../../util/status";

export const setArchived = adminProcedure
  .route({ method: "POST", path: "/{id}/archived" })
  .input(ingredientArchiveSchema)
  .handler(async ({ input, context, errors }) => {
    const [updated] = await context.db
      .update(ingredient)
      .set({
        archived: archivedValue(ingredient.archived, input.archived),
        modifiedBy: context.userId,
      })
      .where(eq(ingredient.id, input.id))
      .returning({ id: ingredient.id });

    if (!updated) {
      throw errors.NOT_FOUND({ message: "El ingrediente no existe" });
    }

    return updated;
  });
