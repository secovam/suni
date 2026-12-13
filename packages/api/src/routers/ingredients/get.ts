import { ingredientIdSchema } from "@suni/db/validation/ingredients";

import { protectedProcedure } from "../../index";
import { withActiveOffers } from "./offers";
import { unitLockedSql } from "./unit-lock";

export const get = protectedProcedure
  .route({ method: "GET", path: "/{id}" })
  .input(ingredientIdSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { ingredient: ["read"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    const found = await context.db.query.ingredient.findFirst({
      where: { id: input.id },
      with: {
        ...withActiveOffers,
        presentations: {
          columns: {
            id: true,
            name: true,
            content: true,
            price: true,
            archived: true,
          },
          orderBy: { name: "asc" },
        },
      },
      extras: { unitLocked: (table) => unitLockedSql(table.id) },
    });

    if (!found) {
      throw errors.NOT_FOUND({ message: "El ingrediente no existe" });
    }

    return found;
  });
