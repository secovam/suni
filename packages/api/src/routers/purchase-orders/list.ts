import { purchaseOrderListSchema } from "@suni/db/validation/purchase-orders";

import { protectedProcedure } from "../../index";
import { orderStatus, orderTotal } from "../purchases/summary";

export const list = protectedProcedure
  .route({ method: "GET", path: "/" })
  .input(purchaseOrderListSchema)
  .handler(async ({ input: { supplierId }, context, errors }) => {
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
