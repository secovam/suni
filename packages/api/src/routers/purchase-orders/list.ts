import { purchaseOrderListSchema } from "@suni/db/validation/purchase-orders";

import { protectedProcedure } from "../../index";
import { orderStatus, orderTotal } from "../purchases/summary";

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
        items: { columns: { quantity: true, unitPrice: true } },
      },
    });

    return orders.map(({ items, ...order }) => ({
      ...order,
      status: orderStatus(order.purchase.status, order.cancelledAt),
      itemCount: items.length,
      total: orderTotal(items),
    }));
  });
