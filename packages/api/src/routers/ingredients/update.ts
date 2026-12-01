import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientUpdateSchema } from "@suni/db/validation/ingredients";
import { and, eq, isNull } from "drizzle-orm";

import { adminProcedure } from "../../index";
import { isUniqueViolation } from "../../util/db-errors";
import { duplicateIngredientName } from "./errors";

export const update = adminProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(ingredientUpdateSchema)
  .handler(async ({ input, context, errors }) => {
    const { id, ...fields } = input;

    try {
      const [updated] = await context.db
        .update(ingredient)
        .set({ ...fields, modifiedBy: context.userId })
        .where(and(eq(ingredient.id, id), isNull(ingredient.archived)))
        .returning({ id: ingredient.id });

      if (updated) {
        return updated;
      }
    } catch (error) {
      if (error instanceof Error && isUniqueViolation(error)) {
        throw duplicateIngredientName();
      }

      throw error;
    }

    throw errors.NOT_FOUND({
      message: "El ingrediente no existe o está archivado",
    });
  });
