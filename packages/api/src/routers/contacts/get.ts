import { z } from "zod";

import { protectedProcedure } from "../../index";

export const get = protectedProcedure
  .route({ method: "GET", path: "/{id}" })
  .input(z.object({ id: z.string() }))
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success: canRead } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { contact: ["read"] },
      },
    });

    if (!canRead) {
      throw errors.FORBIDDEN();
    }

    const { success: canReadAll } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { contact: ["read:all"] },
      },
    });

    const found = await context.db.query.contact.findFirst({
      where: canReadAll
        ? { id: input.id }
        : { id: input.id, branch: { sellerId: userId } },
      columns: canReadAll ? undefined : { modifiedBy: false },
      with: {
        branch: { columns: { id: true, name: true, archived: true } },
        customer: { columns: { id: true, name: true, archived: true } },
      },
    });

    if (!found) {
      throw errors.NOT_FOUND({ message: "El contacto no existe" });
    }

    return found;
  });
