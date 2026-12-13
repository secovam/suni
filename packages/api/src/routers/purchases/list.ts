import type { purchase } from "@suni/db/schema/purchase-orders";
import { purchaseSearchSchema } from "@suni/db/validation/purchase-orders";
import { gte, lt, sql } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { summarizePurchase } from "./summary";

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
  .route({ method: "GET", path: "/" })
  .input(purchaseSearchSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { purchase: ["read"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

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
