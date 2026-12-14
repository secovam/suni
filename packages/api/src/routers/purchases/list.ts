import {
  purchaseOrder,
  purchaseOrderItem,
} from "@suni/db/schema/purchase-orders";
import type { purchase } from "@suni/db/schema/purchase-orders";
import { purchaseSearchSchema } from "@suni/db/validation/purchase-orders";
import { gte, lt, sql } from "drizzle-orm";

import { protectedProcedure } from "../../index";

// created_at holds UTC; convert Mexico City calendar bounds so created_at stays indexable.
function createdFrom(date: string) {
  return (table: typeof purchase) =>
    gte(
      table.createdAt,
      sql`(${date}::timestamp at time zone 'America/Mexico_City' at time zone 'UTC')`
    );
}

function createdUntil(date: string) {
  return (table: typeof purchase) =>
    lt(
      table.createdAt,
      sql`((${date}::date + 1)::timestamp at time zone 'America/Mexico_City' at time zone 'UTC')`
    );
}

export const list = protectedProcedure
  .meta({ permissions: { purchase: ["read"] } })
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
        ...(folio && {
          folio: { ilike: `%${folio.replaceAll(/[\\%_]/gu, "\\$&")}%` },
        }),
        ...((dateFrom || dateTo) && {
          AND: [
            ...(dateFrom ? [{ RAW: createdFrom(dateFrom) }] : []),
            ...(dateTo ? [{ RAW: createdUntil(dateTo) }] : []),
          ],
        }),
        ...((supplierId || ingredientId) && {
          orders: {
            ...(supplierId && { supplierId }),
            ...(ingredientId && { items: { ingredientId } }),
          },
        }),
      },
      orderBy: { createdAt: sortOrder, id: sortOrder },
      with: {
        orders: {
          columns: { supplierName: true, cancelledAt: true },
          orderBy: { supplierName: "asc" },
        },
      },
      extras: {
        itemCount: (table) =>
          sql<number>`(select count(*)::int from ${purchaseOrderItem} where ${purchaseOrderItem.purchaseId} = ${table.id})`,
        activeTotal: (table) =>
          sql<
            string | null
          >`(select case when bool_or(${purchaseOrderItem.unitPrice} is null) then null else coalesce(sum(round(${purchaseOrderItem.quantity} * ${purchaseOrderItem.unitPrice}, 2)), 0)::numeric(18, 2)::text end from ${purchaseOrderItem} inner join ${purchaseOrder} on ${purchaseOrder.id} = ${purchaseOrderItem.purchaseOrderId} where ${purchaseOrderItem.purchaseId} = ${table.id} and ${purchaseOrder.cancelledAt} is null)`,
      },
    });

    return purchases.map(({ orders, ...entry }) => {
      const activeSupplierCount = orders.filter(
        ({ cancelledAt }) => cancelledAt === null
      ).length;

      return {
        ...entry,
        supplierNames: orders.map(({ supplierName }) => supplierName),
        supplierCount: orders.length,
        activeSupplierCount,
        partiallyCancelled:
          activeSupplierCount > 0 && activeSupplierCount < orders.length,
      };
    });
  });
