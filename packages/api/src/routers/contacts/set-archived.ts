import { branch } from "@suni/db/schema/branches";
import { contact } from "@suni/db/schema/contacts";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { activeBranchIdsSql, archivedValue } from "../../util/status";

export const setArchived = protectedProcedure
  .route({ method: "POST", path: "/{id}/archived" })
  .input(z.object({ id: z.string(), archived: z.boolean() }))
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success: canArchive } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { contact: ["archive"] },
      },
    });

    if (!canArchive) {
      throw errors.FORBIDDEN();
    }

    const { success: canReadAll } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { contact: ["read:all"] },
      },
    });

    const [updated] = await context.db
      .update(contact)
      .set({
        archived: archivedValue(contact.archived, input.archived),
        modifiedBy: userId,
      })
      // An archived branch or customer wins: the contact status cannot change under it.
      .where(
        and(
          eq(contact.id, input.id),
          inArray(contact.branchId, activeBranchIdsSql(context.db)),
          canReadAll
            ? undefined
            : inArray(
                contact.branchId,
                context.db
                  .select({ id: branch.id })
                  .from(branch)
                  .where(eq(branch.sellerId, userId))
              )
        )
      )
      .returning({ id: contact.id });

    if (!updated) {
      throw errors.NOT_FOUND({
        message:
          "El contacto no existe o su sucursal o cliente están archivados",
      });
    }

    return updated;
  });
