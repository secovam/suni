import { supplier } from "@suni/db/schema/suppliers";
import { supplierSchema } from "@suni/db/validation/suppliers";

import { protectedProcedure } from "../../index";

export const create = protectedProcedure
  .route({ method: "POST", path: "/" })
  .input(supplierSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { supplier: ["create"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    const [created] = await context.db
      .insert(supplier)
      .values({ ...input, modifiedBy: userId })
      .returning({ id: supplier.id });

    return created;
  });
