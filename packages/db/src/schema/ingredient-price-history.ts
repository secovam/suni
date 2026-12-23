import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { ingredientPresentation } from "./ingredient-presentations";
import { ingredientSupplier } from "./ingredient-suppliers";
import { ingredient } from "./ingredients";

export const ingredientPriceHistory = pgTable(
  "ingredient_price_history",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    ingredientId: text("ingredient_id")
      .notNull()
      .references(() => ingredient.id),
    offerId: text("offer_id").references(() => ingredientSupplier.id),
    presentationId: text("presentation_id").references(
      () => ingredientPresentation.id
    ),
    price: numeric("price", { precision: 16, scale: 6 }),
    content: numeric("content", { precision: 11, scale: 3 }),
    changedAt: timestamp("changed_at")
      .default(sql`clock_timestamp()`)
      .notNull(),
    modifiedBy: text("modified_by")
      .notNull()
      .references(() => user.id),
  },
  (table) => [
    foreignKey({
      name: "ingredient_price_history_offer_fk",
      columns: [table.offerId, table.ingredientId],
      foreignColumns: [ingredientSupplier.id, ingredientSupplier.ingredientId],
    }),
    foreignKey({
      name: "ingredient_price_history_presentation_fk",
      columns: [table.presentationId, table.ingredientId],
      foreignColumns: [
        ingredientPresentation.id,
        ingredientPresentation.ingredientId,
      ],
    }),
    check(
      "ingredient_price_history_source",
      sql`(${table.presentationId} is null and ${table.offerId} is not null and ${table.content} is null)
        or (${table.presentationId} is not null and ${table.content} is not null and ${table.content} > 0 and ${table.price} is not null)`
    ),
    check("ingredient_price_history_nonnegative", sql`${table.price} >= 0`),
    index("ingredient_price_history_series_idx").on(
      table.ingredientId,
      table.offerId,
      table.presentationId,
      table.id
    ),
  ]
);
