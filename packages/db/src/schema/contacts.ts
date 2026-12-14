import { createId } from "@paralleldrive/cuid2";
import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { user } from "./auth";
import { branch } from "./branches";
import { customer } from "./customers";

export const contact = pgTable(
  "contact",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    phoneExtension: text("phone_extension").notNull().default(""),
    position: text("position").notNull().default(""),
    customerId: text("customer_id")
      .notNull()
      .references(() => customer.id),
    branchId: text("branch_id")
      .notNull()
      .references(() => branch.id),
    archived: timestamp("archived"),
    modifiedBy: text("modified_by")
      .notNull()
      .references(() => user.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("contact_branch_archived_idx").on(table.branchId, table.archived),
    index("contact_customer_archived_idx").on(table.customerId, table.archived),
  ]
);
