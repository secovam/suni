import { ORPCError } from "@orpc/server";
import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientPresentationSchema } from "@suni/db/validation/ingredient-presentations";
import { isWholeNumber } from "@suni/db/validation/units";
import { and, eq, isNull } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const create = protectedProcedure
  .route({ method: "POST", path: "/" })
  .input(ingredientPresentationSchema)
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

    return context.db.transaction(async (tx) => {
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

      const [created] = await tx
        .insert(ingredientPresentation)
        .values({ ...input, modifiedBy: userId })
        .onConflictDoNothing()
        .returning({ id: ingredientPresentation.id });

      if (!created) {
        throw new ORPCError("CONFLICT", {
          message: "Ya existe una presentación con ese nombre",
        });
      }

      return created;
    });
  });
