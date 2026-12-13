import { branch } from "@suni/db/schema/branches";
import { contact } from "@suni/db/schema/contacts";
import { contactSchema } from "@suni/db/validation/contacts";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { activeBranchIdsSql } from "../../util/status";

export const update = protectedProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(contactSchema.extend({ id: z.string() }))
  .handler(async ({ input, context, errors }) => {
    const { id, ...fields } = input;
    const { id: userId } = context.session.user;

    const { success: canUpdate } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { contact: ["update"] },
      },
    });

    if (!canUpdate) {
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
      .set({ ...fields, modifiedBy: userId })
      .where(
        and(
          eq(contact.id, id),
          isNull(contact.archived),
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
          "El contacto no existe, o él, su sucursal o su cliente están archivados",
      });
    }

    return updated;
  });
