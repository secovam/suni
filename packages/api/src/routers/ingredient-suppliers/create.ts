import { ORPCError } from "@orpc/server";
import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredient } from "@suni/db/schema/ingredients";
import { supplier } from "@suni/db/schema/suppliers";
import { ingredientSupplierSchema } from "@suni/db/validation/ingredient-suppliers";
import { toBasePrice } from "@suni/db/validation/units";
import { and, eq, isNull } from "drizzle-orm";

import { protectedProcedure } from "../../index";

// A repeated pair is a conflict instead of an automatic unarchive: restoring
// an offer is a deliberate action and must not silently overwrite its price.
export const create = protectedProcedure
  .route({ method: "POST", path: "/" })
  .input(ingredientSupplierSchema)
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
      const { ingredientId, supplierId, expectedUnit, price } = input;

      const [parentIngredient] = await tx
        .select({ unit: ingredient.unit })
        .from(ingredient)
        .where(
          and(eq(ingredient.id, ingredientId), isNull(ingredient.archived))
        )
        .for("share");

      if (!parentIngredient) {
        throw errors.NOT_FOUND({
          message: "El ingrediente no existe o está archivado",
        });
      }

      if (parentIngredient.unit !== expectedUnit) {
        throw new ORPCError("CONFLICT", {
          message:
            "Cambió la unidad del ingrediente. Vuelve a abrir el formulario y revisa el precio.",
        });
      }

      const [parentSupplier] = await tx
        .select({ id: supplier.id })
        .from(supplier)
        .where(and(eq(supplier.id, supplierId), isNull(supplier.archived)))
        .for("share");

      if (!parentSupplier) {
        throw errors.NOT_FOUND({
          message: "El proveedor no existe o está archivado",
        });
      }

      const [created] = await tx
        .insert(ingredientSupplier)
        .values({
          ingredientId,
          supplierId,
          price: toBasePrice(price, expectedUnit),
          modifiedBy: userId,
        })
        .onConflictDoNothing()
        .returning({ id: ingredientSupplier.id });

      if (!created) {
        throw new ORPCError("CONFLICT", {
          message:
            "Este proveedor ya ofrece el ingrediente. Si está archivado, desarchívalo",
        });
      }

      return created;
    });
  });
