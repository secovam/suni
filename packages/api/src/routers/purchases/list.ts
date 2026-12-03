import type { purchase } from "@suni/db/schema/purchase-orders";
import { purchaseSearchSchema } from "@suni/db/validation/purchase-orders";
import { gte, lte, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

import { adminProcedure } from "../../index";
import { summarizePurchase } from "./summary";

// created_at holds UTC; staff pick dates on Mexico City's calendar.
function purchaseDay(createdAt: AnyPgColumn) {
  return sql`(${createdAt} at time zone 'UTC' at time zone 'America/Mexico_City')::date`;
}

// A function, not plain SQL: the relational query aliases the purchase table.
function createdFrom(date: string) {
  return (table: typeof purchase) => gte(purchaseDay(table.createdAt), date);
}

function createdUntil(date: string) {
  return (table: typeof purchase) => lte(purchaseDay(table.createdAt), date);
}

export const list = adminProcedure
  .route({ method: "GET", path: "/" })
  .input(purchaseSearchSchema)
  .handler(async ({ input, context }) => {
    const {
      supplierId,
      ingredientId,
      folio,
      dateFrom,
      dateTo,
      sortOrder = "desc",
    } = input;

    const purchases = await context.db.query.purchase.findMany({
      where: {
        folio: folio
          ? { ilike: `%${folio.replaceAll(/[\\%_]/gu, "\\$&")}%` }
          : undefined,
        AND: [
          dateFrom ? { RAW: createdFrom(dateFrom) } : {},
          dateTo ? { RAW: createdUntil(dateTo) } : {},
        ],
        orders:
          supplierId || ingredientId
            ? {
                supplierId,
                items: ingredientId ? { offer: { ingredientId } } : undefined,
              }
            : undefined,
      },
      orderBy: { createdAt: sortOrder, id: sortOrder },
      with: {
        orders: {
          columns: { supplierName: true, cancelledAt: true },
          orderBy: { supplierName: "asc" },
          with: { items: { columns: { quantity: true, unitPrice: true } } },
        },
      },
    });

    return purchases.map(({ orders, ...entry }) => ({
      ...entry,
      supplierNames: orders.map(({ supplierName }) => supplierName),
      itemCount: orders.reduce((count, { items }) => count + items.length, 0),
      ...summarizePurchase(orders),
    }));
  });
