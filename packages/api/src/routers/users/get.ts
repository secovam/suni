import { user } from "@suni/db/schema/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure } from "../../index";

export const get = protectedProcedure
  .route({ method: "GET", path: "/{id}" })
  .input(z.object({ id: z.string() }))
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: { userId, permissions: { user: ["get"] } },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    const [row] = await context.db
      .select()
      .from(user)
      .where(eq(user.id, input.id))
      .limit(1);

    if (!row) {
      throw errors.NOT_FOUND({ message: "El usuario no existe" });
    }

    return row;
  });
