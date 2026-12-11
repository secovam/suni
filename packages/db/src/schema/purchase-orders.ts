import { createId } from "@paralleldrive/cuid2";
import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  numeric,
  pgEnum,
  pgSequence,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { ingredientPresentation } from "./ingredient-presentations";
import { ingredientSupplier } from "./ingredient-suppliers";
import { ingredientUnit } from "./ingredients";
import { PURCHASE_STATUSES } from "./purchase-enums";
import { supplier } from "./suppliers";

export const purchaseOrderStatus = pgEnum("purchase_status", PURCHASE_STATUSES);

// Folios have six digits, so the sequence stops instead of wrapping into a duplicate.
const FOLIO_SEQUENCE = { maxValue: 999_999 } as const;

export const purchaseFolio = pgSequence("purchase_folio_seq", FOLIO_SEQUENCE);

export const purchaseOrderFolio = pgSequence(
  "purchase_order_folio_seq",
  FOLIO_SEQUENCE
);

// Raw because a column default cannot hold bind parameters.
function folioDefault(prefix: string, sequence: typeof purchaseFolio) {
  return sql.raw(
    `'${prefix}' || lpad(nextval('${sequence.seqName}')::text, 6, '0')`
  );
}

export const purchase = pgTable(
  "purchase",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    folio: text("folio")
      .notNull()
      .unique()
      .default(folioDefault("CG-", purchaseFolio)),
    status: purchaseOrderStatus("status").notNull(),
    notes: text("notes").notNull().default(""),
    createdBy: text("created_by")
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
    cancelledAt: timestamp("cancelled_at"),
  },
  (table) => [
    check(
      "purchase_cancelled_at_matches_status",
      sql`(${table.status} = 'cancelled') = (${table.cancelledAt} is not null)`
    ),
  ]
);

// An order follows its purchase's status unless it was cancelled on its own.
export const purchaseOrder = pgTable(
  "purchase_order",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    folio: text("folio")
      .notNull()
      .unique()
      .default(folioDefault("OC-", purchaseOrderFolio)),
    purchaseId: text("purchase_id")
      .notNull()
      .references(() => purchase.id),
    supplierId: text("supplier_id")
      .notNull()
      .references(() => supplier.id),
    supplierName: text("supplier_name").notNull(),
    supplierRfc: text("supplier_rfc").notNull(),
    cancelledAt: timestamp("cancelled_at"),
  },
  (table) => [
    unique("purchase_order_purchase_supplier_unique").on(
      table.purchaseId,
      table.supplierId
    ),
    // Target of the item's composite key that pins its purchase_id.
    unique("purchase_order_id_purchase_unique").on(table.id, table.purchaseId),
    index("purchase_order_supplier_id_idx").on(table.supplierId),
  ]
);

export const purchaseOrderItem = pgTable(
  "purchase_order_item",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => createId()),
    purchaseOrderId: text("purchase_order_id")
      .notNull()
      .references(() => purchaseOrder.id),
    purchaseId: text("purchase_id")
      .notNull()
      .references(() => purchase.id),
    offerId: text("offer_id")
      .notNull()
      .references(() => ingredientSupplier.id),
    presentationId: text("presentation_id").references(
      () => ingredientPresentation.id
    ),
    presentationLabel: text("presentation_label").notNull().default(""),
    ingredientId: text("ingredient_id").notNull(),
    ingredientName: text("ingredient_name").notNull(),
    unit: ingredientUnit("unit").notNull(),
    quantity: numeric("quantity", { precision: 14, scale: 3 }).notNull(),
    unitPrice: numeric("unit_price", { precision: 16, scale: 6 }),
  },
  (table) => [
    uniqueIndex("purchase_order_item_base_unique")
      .on(table.purchaseOrderId, table.offerId)
      .where(sql`${table.presentationId} is null`),
    unique("purchase_order_item_presentation_unique").on(
      table.purchaseOrderId,
      table.offerId,
      table.presentationId
    ),
    index("purchase_order_item_presentation_idx").on(table.presentationId),
    index("purchase_order_item_offer_id_idx").on(table.offerId),
    // An ingredient is bought from one supplier per purchase. The composite
    // keys below keep purchase_id and ingredient_id equal to their sources.
    unique("purchase_order_item_purchase_ingredient_unique").on(
      table.purchaseId,
      table.ingredientId
    ),
    foreignKey({
      name: "purchase_order_item_order_purchase_fk",
      columns: [table.purchaseOrderId, table.purchaseId],
      foreignColumns: [purchaseOrder.id, purchaseOrder.purchaseId],
    }),
    foreignKey({
      name: "purchase_order_item_offer_ingredient_fk",
      columns: [table.offerId, table.ingredientId],
      foreignColumns: [ingredientSupplier.id, ingredientSupplier.ingredientId],
    }),
    check("purchase_order_item_quantity_positive", sql`${table.quantity} > 0`),
    check(
      "purchase_order_item_price_nonnegative",
      sql`${table.unitPrice} >= 0`
    ),
  ]
);
