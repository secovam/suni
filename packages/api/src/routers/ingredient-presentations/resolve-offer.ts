import { ORPCError } from "@orpc/server";
import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { supplier } from "@suni/db/schema/suppliers";
import { and, eq, isNotNull, isNull } from "drizzle-orm";

import type { Context } from "../../context";

export async function resolvePresentationOffer(
  tx: Context["db"],
  ingredientId: string,
  supplierId: string,
  modifiedBy: string
) {
  const [activeSupplier] = await tx
    .select({ id: supplier.id })
    .from(supplier)
    .where(and(eq(supplier.id, supplierId), isNull(supplier.archived)))
    .for("share");

  if (!activeSupplier) {
    throw new ORPCError("NOT_FOUND", {
      message: "El proveedor no existe o está archivado",
    });
  }

  const [created] = await tx
    .insert(ingredientSupplier)
    .values({ ingredientId, supplierId: activeSupplier.id, modifiedBy })
    .onConflictDoUpdate({
      target: [ingredientSupplier.ingredientId, ingredientSupplier.supplierId],
      set: { archived: null, modifiedBy },
      setWhere: isNotNull(ingredientSupplier.archived),
    })
    .returning({ id: ingredientSupplier.id });

  if (created) {
    return created.id;
  }

  const [offer] = await tx
    .select({ id: ingredientSupplier.id })
    .from(ingredientSupplier)
    .where(
      and(
        eq(ingredientSupplier.ingredientId, ingredientId),
        eq(ingredientSupplier.supplierId, supplierId),
        isNull(ingredientSupplier.archived)
      )
    )
    .for("share");

  if (!offer) {
    throw new ORPCError("CONFLICT", {
      message:
        "La relación de este proveedor con el ingrediente está archivada",
    });
  }

  return offer.id;
}
