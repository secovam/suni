import { purchase, purchaseOrder } from "@suni/db/schema/purchase-orders";
import { purchaseIdSchema } from "@suni/db/validation/purchase-orders";
import { and, eq, isNull, ne } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const cancel = protectedProcedure
  .route({ method: "POST", path: "/{id}/cancel" })
  .input(purchaseIdSchema)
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
      const cancelledAt = new Date();

      const [cancelled] = await tx
        .update(purchase)
        .set({ status: "cancelled", cancelledAt, modifiedBy: userId })
        .where(and(eq(purchase.id, id), ne(purchase.status, "cancelled")))
        .returning({ id: purchase.id });

      if (!cancelled) {
        const exists = await tx.query.purchase.findFirst({
          where: { id },
          columns: { id: true },
        });

        if (!exists) {
          throw errors.NOT_FOUND({ message: "La compra no existe" });
        }

        return exists;
      }

      await tx
        .update(purchaseOrder)
        .set({ cancelledAt })
        .where(
          and(
            eq(purchaseOrder.purchaseId, id),
            isNull(purchaseOrder.cancelledAt)
          )
        );

      return cancelled;
    });
  });
