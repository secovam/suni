import { branch } from "@suni/db/schema/branches";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { activeCustomerIdsSql, archivedValue } from "../../util/status";

export const setArchived = protectedProcedure
  .route({ method: "POST", path: "/{id}/archived" })
  .input(z.object({ id: z.string(), archived: z.boolean() }))
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success: canArchive } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { branch: ["archive"] },
      },
    });

    if (!canArchive) {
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
      .set({
        archived: archivedValue(branch.archived, input.archived),
        modifiedBy: userId,
      })
      // An archived customer wins: the branch status cannot change under it.
      .where(
        and(
          eq(branch.id, input.id),
          inArray(branch.customerId, activeCustomerIdsSql(context.db)),
          canReadAll ? undefined : eq(branch.sellerId, userId)
        )
      )
      .returning({ id: branch.id });

    if (!updated) {
      throw errors.NOT_FOUND({
        message: "La sucursal no existe o su cliente está archivado",
      });
    }

    return updated;
  });
