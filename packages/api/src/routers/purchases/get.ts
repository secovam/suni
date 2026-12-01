import { ORPCError } from "@orpc/server";
import { purchaseIdSchema } from "@suni/db/validation/purchase-orders";

import type { Context } from "../../context";
import { adminProcedure } from "../../index";
import { orderTotal, summarizePurchase } from "./totals";

interface OrderWithItems {
  supplierId: string;
  items: { ingredientId: string }[];
}

// Items store the ingredient, not the offer. A draft is edited through its
// offers, and each (ingredient, supplier) pair maps to exactly one offer.
async function findOfferIds(db: Context["db"], orders: OrderWithItems[]) {
  const offers = await db.query.ingredientSupplier.findMany({
    where: {
      ingredientId: {
        in: orders.flatMap(({ items }) =>
          items.map(({ ingredientId }) => ingredientId)
        ),
      },
      supplierId: { in: orders.map(({ supplierId }) => supplierId) },
    },
    columns: { id: true, ingredientId: true, supplierId: true },
  });

  const byPair = new Map(
    offers.map(({ id, ingredientId, supplierId }) => [
      `${supplierId}:${ingredientId}`,
      id,
    ])
  );

  return (supplierId: string, ingredientId: string) => {
    const offerId = byPair.get(`${supplierId}:${ingredientId}`);

    if (!offerId) {
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "No se encontró la oferta de una partida",
      });
    }

    return offerId;
  };
}

export const get = adminProcedure
  .route({ method: "GET", path: "/{id}" })
  .input(purchaseIdSchema)
  .handler(async ({ input: { id }, context, errors }) => {
    const found = await context.db.query.purchase.findFirst({
      where: { id },
      with: {
        orders: { orderBy: { supplierName: "asc" }, with: { items: true } },
      },
    });

    if (!found) {
      const order = await context.db.query.purchaseOrder.findFirst({
        where: { id },
        with: { items: true },
      });

      if (!order) {
        throw errors.NOT_FOUND({ message: "La orden de compra no existe" });
      }

      return {
        scope: "supplierOrder" as const,
        ...order,
        total: orderTotal(order.items),
      };
    }

    const offerId = await findOfferIds(context.db, found.orders);

    return {
      scope: "purchase" as const,
      ...found,
      ...summarizePurchase(found.orders),
      orders: found.orders.map((order) => ({
        ...order,
        items: order.items.map((item) => ({
          ...item,
          offerId: offerId(order.supplierId, item.ingredientId),
        })),
        total: orderTotal(order.items),
      })),
    };
  });
