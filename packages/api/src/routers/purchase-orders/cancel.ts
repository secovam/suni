import { ORPCError } from "@orpc/server";
import { purchase, purchaseOrder } from "@suni/db/schema/purchase-orders";
import {
  canCancelOrder,
  purchaseOrderIdSchema,
} from "@suni/db/validation/purchase-orders";
import { eq, sql } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const cancel = protectedProcedure
  .route({ method: "POST", path: "/{id}/cancel" })
  .input(purchaseOrderIdSchema)
  .handler(async ({ input: { id }, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { purchase: ["cancel"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    return context.db.transaction(async (tx) => {
      const [parent] = await tx
        .select({
          id: purchase.id,
          status: purchase.status,
        })
        .from(purchaseOrder)
        .innerJoin(purchase, eq(purchaseOrder.purchaseId, purchase.id))
        .where(eq(purchaseOrder.id, id))
        .for("update", { of: purchase });

      if (!parent) {
        throw errors.NOT_FOUND({ message: "La orden de compra no existe" });
      }

      const [order] = await tx
        .select({ cancelledAt: purchaseOrder.cancelledAt })
        .from(purchaseOrder)
        .where(eq(purchaseOrder.id, id))
        .for("update");

      if (!order) {
        throw errors.NOT_FOUND({ message: "La orden de compra no existe" });
      }

      if (order.cancelledAt) {
        return { id };
      }

      if (!canCancelOrder(parent.status)) {
        throw new ORPCError("CONFLICT", {
          message: "Edita la compra en borrador para quitar un proveedor",
        });
      }

      const cancelledAt = new Date();

      await tx
        .update(purchaseOrder)
        .set({ cancelledAt })
        .where(eq(purchaseOrder.id, id));

      const noRemainingOrders = sql`not exists (
        select 1 from ${purchaseOrder}
        where ${purchaseOrder.purchaseId} = ${purchase.id}
          and ${purchaseOrder.cancelledAt} is null
      )`;

      await tx
        .update(purchase)
        .set({
          modifiedBy: userId,
          status: sql`case when ${noRemainingOrders} then 'cancelled' else ${purchase.status} end`,
          cancelledAt: sql`case when ${noRemainingOrders} then ${cancelledAt.toISOString()}::timestamp else ${purchase.cancelledAt} end`,
        })
        .where(eq(purchase.id, parent.id))
        .returning({ id: purchase.id });

      return { id };
    });
  });
