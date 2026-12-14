import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientSchema } from "@suni/db/validation/ingredients";

import { protectedProcedure } from "../../index";
import { duplicateIngredientName } from "./errors";

export const create = protectedProcedure
  .meta({ permissions: { ingredient: ["create"] } })
  .route({ method: "POST", path: "/" })
  .input(ingredientSchema)
  .handler(async ({ input, context }) => {
    const { id: userId } = context.session.user;

    const [created] = await context.db
      .insert(ingredient)
      .values({ ...input, modifiedBy: userId })
      .onConflictDoNothing()
      .returning({ id: ingredient.id });

    if (!created) {
      throw duplicateIngredientName();
    }

    return created;
  });
