import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientSchema } from "@suni/db/validation/ingredients";

import { protectedProcedure } from "../../index";
import { duplicateIngredientName } from "./errors";

export const create = protectedProcedure
  .route({ method: "POST", path: "/" })
  .input(ingredientSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { ingredient: ["create"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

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
