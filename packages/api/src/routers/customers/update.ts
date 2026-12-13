import { customer } from "@suni/db/schema/customers";
import { customerSchema } from "@suni/db/validation/customers";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure } from "../../index";

export const update = protectedProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(customerSchema.extend({ id: z.string() }))
  .handler(async ({ input, context, errors }) => {
    const { id, ...fields } = input;

    const { id: userId } = context.session.user;

    const { success: canUpdate } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { customer: ["update"] },
      },
    });

    if (!canUpdate) {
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
      .set({ ...fields, modifiedBy: userId })
      // Archived customers are read-only until restored.
      .where(
        and(
          eq(customer.id, id),
          isNull(customer.archived),
          canReadAll ? undefined : eq(customer.sellerId, userId)
        )
      )
      .returning({ id: customer.id });

    if (!updated) {
      throw errors.NOT_FOUND({
        message: "El cliente no existe o está archivado",
      });
    }

    return updated;
  });
