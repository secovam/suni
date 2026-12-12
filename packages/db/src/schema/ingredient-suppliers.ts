import { createId } from "@paralleldrive/cuid2";
import { sql } from "drizzle-orm";
import {
  check,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { ingredient } from "./ingredients";
import { supplier } from "./suppliers";

// An offer: one supplier sells one ingredient. Price is per base unit (g, ml, or piece).
export const ingredientSupplier = pgTable(
  "ingredient_supplier",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    ingredientId: text("ingredient_id")
      .notNull()
      .references(() => ingredient.id),
    supplierId: text("supplier_id")
      .notNull()
      .references(() => supplier.id),
    price: numeric("price", { precision: 16, scale: 6 }),
    modifiedBy: text("modified_by")
      .notNull()
      .references(() => user.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    archived: timestamp("archived"),
  },
  (table) => [
    unique("ingredient_supplier_ingredient_supplier_unique").on(
      table.ingredientId,
      table.supplierId
    ),
    // Target of the purchase item's composite key that pins its ingredient_id.
    unique("ingredient_supplier_id_ingredient_unique").on(
      table.id,
      table.ingredientId
    ),
    index("ingredient_supplier_supplier_id_idx").on(table.supplierId),
    check("ingredient_supplier_price_nonnegative", sql`${table.price} >= 0`),
  ]
);
