import { branch } from "@suni/db/schema/branches";
import { branchSchema } from "@suni/db/validation/branches";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { activeCustomerIdsSql } from "../../util/status";

export const update = protectedProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(branchSchema.extend({ id: z.string() }))
  .handler(async ({ input, context, errors }) => {
    const { id, ...fields } = input;

    const { id: userId } = context.session.user;

    const { success: canUpdate } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { branch: ["update"] },
      },
    });

    if (!canUpdate) {
      throw errors.FORBIDDEN();
    }

    const { success: canReadAll } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { branch: ["read:all"] },
      },
    });

    const [updated] = await context.db
      .update(branch)
      .set({ ...fields, modifiedBy: userId })
      .where(
        and(
          eq(branch.id, id),
          isNull(branch.archived),
          inArray(branch.customerId, activeCustomerIdsSql(context.db)),
          canReadAll ? undefined : eq(branch.sellerId, userId)
        )
      )
      .returning({ id: branch.id });

    if (!updated) {
      throw errors.NOT_FOUND({
        message: "La sucursal no existe, o ella o su cliente están archivados",
      });
    }

    return updated;
  });
