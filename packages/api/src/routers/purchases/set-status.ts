import { ORPCError } from "@orpc/server";
import { PURCHASE_STATUS_LABELS } from "@suni/db/schema/purchase-enums";
import { purchase } from "@suni/db/schema/purchase-orders";
import {
  PURCHASE_STEP_ORIGIN,
  purchaseStepSchema,
} from "@suni/db/validation/purchase-orders";
import { and, eq } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const setStatus = protectedProcedure
  .route({ method: "POST", path: "/{id}/status" })
  .input(purchaseStepSchema)
  .handler(async ({ input: { id, status }, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { purchase: ["update"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    const origin = PURCHASE_STEP_ORIGIN[status];

    const [updated] = await context.db
      .update(purchase)
      .set({ status, modifiedBy: userId })
      .where(and(eq(purchase.id, id), eq(purchase.status, origin)))
      .returning({ id: purchase.id });

    if (updated) {
      return updated;
    }

    // Read only to pick the message; the UPDATE above already enforced the rule.
    const current = await context.db.query.purchase.findFirst({
      where: { id },
      columns: { id: true },
    });

    if (!current) {
      throw errors.NOT_FOUND({ message: "La compra no existe" });
    }

    throw new ORPCError("CONFLICT", {
      message: `La compra debe estar ${PURCHASE_STATUS_LABELS[origin].toLowerCase()} para marcarla como ${PURCHASE_STATUS_LABELS[status].toLowerCase()}`,
    });
  });
