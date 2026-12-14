import { purchaseIdSchema } from "@suni/db/validation/purchase-orders";

import { protectedProcedure } from "../../index";
import { orderStatus, orderTotal, summarizePurchase } from "./summary";

export const get = protectedProcedure
  .meta({ permissions: { purchase: ["read"] } })
  .route({ method: "GET", path: "/{id}" })
  .input(purchaseIdSchema)
  .handler(async ({ input: { id }, context, errors }) => {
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
