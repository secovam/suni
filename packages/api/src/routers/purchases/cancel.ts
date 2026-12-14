import { purchase, purchaseOrder } from "@suni/db/schema/purchase-orders";
import { purchaseIdSchema } from "@suni/db/validation/purchase-orders";
import { and, eq, isNull, ne } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const cancel = protectedProcedure
  .meta({ permissions: { purchase: ["cancel"] } })
  .route({ method: "POST", path: "/{id}/cancel" })
  .input(purchaseIdSchema)
  .handler(({ input: { id }, context, errors }) => {
    const { id: userId } = context.session.user;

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
