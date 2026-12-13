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
        permissions: { customer: ["read"] },
      },
    });

    if (!canRead) {
      throw errors.FORBIDDEN();
    }

    const { success: canReadAll } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { customer: ["read:all"] },
      },
    });

    if (canReadAll) {
      const found = await context.db.query.customer.findFirst({
        where: { id: input.id },
        with: { seller: { columns: { id: true, name: true } } },
      });

      if (!found) {
        throw errors.NOT_FOUND({ message: "El cliente no existe" });
      }

      return found;
    }

    const found = await context.db.query.customer.findFirst({
      where: { id: input.id, sellerId: userId },
      columns: { sellerId: false, modifiedBy: false },
    });

    if (!found) {
      throw errors.NOT_FOUND({ message: "El cliente no existe" });
    }

    return { ...found, seller: null };
  });
