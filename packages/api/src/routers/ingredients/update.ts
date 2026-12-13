import { ORPCError } from "@orpc/server";
import { ingredient } from "@suni/db/schema/ingredients";
import { ingredientUpdateSchema } from "@suni/db/validation/ingredients";
import { and, eq, isNull, not, or } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { isUniqueViolation } from "../../util/db-errors";
import { duplicateIngredientName } from "./errors";
import { unitLockedSql } from "./unit-lock";

export const update = protectedProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(ingredientUpdateSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { ingredient: ["update"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    const { id, ...fields } = input;

    try {
      const updated = await context.db.transaction(async (tx) => {
        // Offer and purchase creation hold FOR SHARE on the ingredient. Waiting
        // here, in its own statement, lets the guarded UPDATE below take a fresh
        // snapshot that sees rows they committed meanwhile.
        await tx
          .select({ id: ingredient.id })
          .from(ingredient)
          .where(eq(ingredient.id, id))
          .for("update");

        const [row] = await tx
          .update(ingredient)
          .set({ ...fields, modifiedBy: userId })
          .where(
            and(
              eq(ingredient.id, id),
              isNull(ingredient.archived),
              or(
                eq(ingredient.unit, fields.unit),
                not(unitLockedSql(ingredient.id))
              )
            )
          )
          .returning({ id: ingredient.id });

        return row;
      });

      if (updated) {
        return updated;
      }
    } catch (error) {
      if (error instanceof Error && isUniqueViolation(error)) {
        throw duplicateIngredientName();
      }

      throw error;
    }

    // Read only to pick the message; the UPDATE above already enforced the rule.
    const current = await context.db.query.ingredient.findFirst({
      where: { id, archived: { isNull: true } },
      columns: { unit: true },
    });

    if (current && current.unit !== fields.unit) {
      throw new ORPCError("CONFLICT", {
        message:
          "No se puede cambiar la unidad: el ingrediente ya tiene proveedores, presentaciones o compras",
      });
    }

    throw errors.NOT_FOUND({
      message: "El ingrediente no existe o está archivado",
    });
  });
