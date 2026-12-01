import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientSchema } from "@suni/db/validation/ingredients";

import { adminProcedure } from "../../index";
import { duplicateIngredientName } from "./errors";

export const create = adminProcedure
  .route({ method: "POST", path: "/" })
  .input(ingredientSchema)
  .handler(async ({ input, context }) => {
    const [created] = await context.db
      .insert(ingredient)
      .values({ ...input, modifiedBy: context.userId })
      .onConflictDoNothing()
      .returning({ id: ingredient.id });

    if (!created) {
      throw duplicateIngredientName();
    }

    return created;
  });
