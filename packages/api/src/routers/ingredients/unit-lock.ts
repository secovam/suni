import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

// A different unit would reinterpret existing prices and package contents.
export function unitLockedSql(ingredientId: AnyPgColumn) {
  return sql<boolean>`(exists (select 1 from ${ingredientSupplier} where ${ingredientSupplier.ingredientId} = ${ingredientId}) or exists (select 1 from ${ingredientPresentation} where ${ingredientPresentation.ingredientId} = ${ingredientId}))`;
}
