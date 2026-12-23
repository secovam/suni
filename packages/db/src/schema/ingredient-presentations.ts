import { createId } from "@paralleldrive/cuid2";
import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { ingredientSupplier } from "./ingredient-suppliers";
import { ingredient } from "./ingredients";

export const ingredientPresentation = pgTable(
  "ingredient_presentation",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    ingredientId: text("ingredient_id")
      .notNull()
      .references(() => ingredient.id),
    offerId: text("offer_id").references(() => ingredientSupplier.id),
    name: text("name").notNull(),
    content: numeric("content", { precision: 11, scale: 3 }).notNull(),
    price: numeric("price", { precision: 12, scale: 2 }).notNull(),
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
    unique("ingredient_presentation_id_ingredient_unique").on(
      table.id,
      table.ingredientId
    ),
    foreignKey({
      name: "ingredient_presentation_offer_fk",
      columns: [table.offerId, table.ingredientId],
      foreignColumns: [ingredientSupplier.id, ingredientSupplier.ingredientId],
    }),
    uniqueIndex("ingredient_presentation_name_unique").on(
      table.ingredientId,
      sql`coalesce(${table.offerId}, '')`,
      sql`lower(${table.name})`
    ),
    check(
      "ingredient_presentation_content_positive",
      sql`${table.content} > 0`
    ),
    check(
      "ingredient_presentation_price_nonnegative",
      sql`${table.price} >= 0`
    ),
  ]
);
