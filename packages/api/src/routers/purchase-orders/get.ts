import { purchaseOrderIdSchema } from "@suni/db/validation/purchase-orders";

import { protectedProcedure } from "../../index";
import { orderStatus, orderTotal } from "../purchases/summary";

export const get = protectedProcedure
  .route({ method: "GET", path: "/{id}" })
  .input(purchaseOrderIdSchema)
  .handler(async ({ input: { id }, context, errors }) => {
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

    const order = await context.db.query.purchaseOrder.findFirst({
      where: { id },
      with: {
        items: { orderBy: { ingredientName: "asc", id: "asc" } },
        purchase: {
          columns: { id: true, folio: true, status: true, createdAt: true },
        },
      },
    });

    if (!order) {
      throw errors.NOT_FOUND({ message: "La orden de compra no existe" });
    }

    return {
      ...order,
      status: orderStatus(order.purchase.status, order.cancelledAt),
      total: orderTotal(order.items),
    };
  });
