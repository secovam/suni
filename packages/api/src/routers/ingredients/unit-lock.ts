import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { purchaseOrderItem } from "@suni/db/schema/purchase-orders";
import { sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

// Offer prices and purchase lines are stored per g or ml. Once either exists,
// a new unit would silently change what those numbers mean.
export function unitLockedSql(ingredientId: AnyPgColumn) {
  return sql<boolean>`(exists (select 1 from ${ingredientSupplier} where ${ingredientSupplier.ingredientId} = ${ingredientId}) or exists (select 1 from ${purchaseOrderItem} where ${purchaseOrderItem.ingredientId} = ${ingredientId}))`;
}
