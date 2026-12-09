import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

// Offer prices are stored per g or ml, and purchase lines only exist through an
// offer. Once one exists, a new unit would silently change what they mean.
export function unitLockedSql(ingredientId: AnyPgColumn) {
  return sql<boolean>`exists (select 1 from ${ingredientSupplier} where ${ingredientSupplier.ingredientId} = ${ingredientId})`;
}
