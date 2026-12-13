import { purchaseIdSchema } from "@suni/db/validation/purchase-orders";

import { protectedProcedure } from "../../index";
import { orderStatus, orderTotal, summarizePurchase } from "./summary";

export const get = protectedProcedure
  .route({ method: "GET", path: "/{id}" })
  .input(purchaseIdSchema)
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

    const found = await context.db.query.purchase.findFirst({
      where: { id },
      with: {
        orders: {
          orderBy: { supplierName: "asc" },
          with: { items: { orderBy: { ingredientName: "asc", id: "asc" } } },
        },
      },
    });

    if (!found) {
      throw errors.NOT_FOUND({ message: "La compra no existe" });
    }

    return {
      ...found,
      ...summarizePurchase(found.orders),
      orders: found.orders.map((order) => ({
        ...order,
        status: orderStatus(found.status, order.cancelledAt),
        total: orderTotal(order.items),
      })),
    };
  });
