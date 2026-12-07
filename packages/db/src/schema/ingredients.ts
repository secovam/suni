import { createId } from "@paralleldrive/cuid2";
import { sql } from "drizzle-orm";
import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { INGREDIENT_CATEGORIES, INGREDIENT_UNITS } from "./ingredient-enums";

export const ingredientCategory = pgEnum(
  "ingredient_category",
  INGREDIENT_CATEGORIES
);

export const ingredientUnit = pgEnum("ingredient_unit", INGREDIENT_UNITS);

export const ingredient = pgTable(
  "ingredient",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    name: text("name").notNull(),
    category: ingredientCategory("category").notNull(),
    unit: ingredientUnit("unit").notNull(),
    imageUrl: text("image_url").notNull().default(""),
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
    uniqueIndex("ingredient_name_unique").on(sql`lower(${table.name})`),
  ]
);
