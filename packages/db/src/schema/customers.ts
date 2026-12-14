import { createId } from "@paralleldrive/cuid2";
import { index, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { user } from "./auth";
import { ACQUISITION_CHANNELS } from "./customer-enums";

export const acquisitionEnum = pgEnum("acquisition", ACQUISITION_CHANNELS);

export const customer = pgTable(
  "customer",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    name: text("name").notNull(),
    rfc: text("rfc").notNull(),
    street: text("street").notNull(),
    intNumber: text("int_number").notNull().default(""),
    extNumber: text("ext_number").notNull(),
    city: text("city").notNull(),
    suburb: text("suburb").notNull(),
    state: text("state").notNull(),
    postalCode: text("postal_code").notNull(),
    phone: text("phone").notNull(),
    phoneExtension: text("phone_extension").notNull().default(""),
    acquisition: acquisitionEnum("acquisition").notNull(),
    sellerId: text("seller_id")
      .notNull()
      .references(() => user.id),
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
    index("customer_seller_archived_idx").on(table.sellerId, table.archived),
  ]
);
