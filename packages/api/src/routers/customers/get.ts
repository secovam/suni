import { z } from "zod";

import { protectedProcedure } from "../../index";

export const get = protectedProcedure
  .meta({ permissions: { customer: ["read"] } })
  .route({ method: "GET", path: "/{id}" })
  .input(z.object({ id: z.string() }))
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    if (context.can({ customer: ["read:all"] })) {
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
