import { ORPCError } from "@orpc/server";
import { purchase } from "@suni/db/schema/purchase-orders";
import { purchaseUpdateSchema } from "@suni/db/validation/purchase-orders";
import { and, eq } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { writeOrders } from "./write-orders";

export const update = protectedProcedure
  .meta({ permissions: { purchase: ["update"] } })
  .route({ method: "PATCH", path: "/{id}" })
  .input(purchaseUpdateSchema)
  .handler(({ input: { id, items, ...fields }, context, errors }) => {
    const { id: userId } = context.session.user;

    return context.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(purchase)
        .set({ ...fields, modifiedBy: userId })
        .where(and(eq(purchase.id, id), eq(purchase.status, "draft")))
        .returning({ id: purchase.id });

      if (!updated) {
        const exists = await tx.query.purchase.findFirst({
          where: { id },
          columns: { id: true },
        });

        if (!exists) {
          throw errors.NOT_FOUND({ message: "La compra no existe" });
        }

        throw new ORPCError("CONFLICT", {
          message: "Solo se pueden editar compras en borrador",
        });
      }

      await writeOrders(tx, id, items, fields.status);

      return updated;
    });
  });
