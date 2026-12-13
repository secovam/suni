import { customer } from "@suni/db/schema/customers";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { archivedValue } from "../../util/status";

export const setArchived = protectedProcedure
  .route({ method: "POST", path: "/{id}/archived" })
  .input(z.object({ id: z.string(), archived: z.boolean() }))
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success: canArchive } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { customer: ["archive"] },
      },
    });

    if (!canArchive) {
      throw errors.FORBIDDEN();
    }

    const { success: canReadAll } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { customer: ["read:all"] },
      },
    });

    const [updated] = await context.db
      .update(customer)
      .set({
        archived: archivedValue(customer.archived, input.archived),
        modifiedBy: userId,
      })
      .where(
        and(
          eq(customer.id, input.id),
          canReadAll ? undefined : eq(customer.sellerId, userId)
        )
      )
      .returning({ id: customer.id });

    if (!updated) {
      throw errors.NOT_FOUND({ message: "El cliente no existe" });
    }

    return updated;
  });
