import { createId } from "@paralleldrive/cuid2";
import { sql } from "drizzle-orm";
import {
  check,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { PRODUCT_UNITS } from "./product-enums";
import { product } from "./products";

export const productUnit = pgEnum("product_unit", PRODUCT_UNITS);

export const productPresentation = pgTable(
  "product_presentation",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    productId: text("product_id")
      .notNull()
      .references(() => product.id),
    name: text("name").notNull(),
    content: numeric("content", { precision: 11, scale: 3 }).notNull(),
    unit: productUnit("unit").notNull(),
    imageUrl: text("image_url").notNull().default(""),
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
    uniqueIndex("product_presentation_name_unique").on(
      table.productId,
      sql`lower(${table.name})`
    ),
    check("product_presentation_content_positive", sql`${table.content} > 0`),
    check("product_presentation_price_nonnegative", sql`${table.price} >= 0`),
  ]
);
