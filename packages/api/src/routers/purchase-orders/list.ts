import { purchaseOrderItem } from "@suni/db/schema/purchase-orders";
import { purchaseOrderListSchema } from "@suni/db/validation/purchase-orders";
import { sql } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { orderStatus } from "../purchases/summary";

export const list = protectedProcedure
  .meta({ permissions: { purchase: ["read"] } })
  .route({ method: "GET", path: "/" })
  .input(purchaseOrderListSchema)
  .handler(async ({ input: { supplierId }, context }) => {
    const orders = await context.db.query.purchaseOrder.findMany({
      where: { supplierId },
      orderBy: { folio: "desc" },
      with: {
        purchase: {
          columns: { id: true, folio: true, status: true, createdAt: true },
        },
      },
      extras: {
        itemCount: (table) =>
          sql<number>`(select count(*)::int from ${purchaseOrderItem} where ${purchaseOrderItem.purchaseOrderId} = ${table.id})`,
        total: (table) =>
          sql<
            string | null
          >`(select case when bool_or(${purchaseOrderItem.unitPrice} is null) then null else coalesce(sum(round(${purchaseOrderItem.quantity} * ${purchaseOrderItem.unitPrice}, 2)), 0)::numeric(18, 2)::text end from ${purchaseOrderItem} where ${purchaseOrderItem.purchaseOrderId} = ${table.id})`,
      },
    });

    return orders.map((order) => ({
      ...order,
      status: orderStatus(order.purchase.status, order.cancelledAt),
    }));
  });
