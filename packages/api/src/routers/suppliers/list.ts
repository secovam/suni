import { supplierListSchema } from "@suni/db/validation/suppliers";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const list = protectedProcedure
  .route({ method: "GET", path: "/" })
  .input(supplierListSchema)
  .handler(async ({ input, context, errors }) => {
    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId: context.session.user.id,
        permissions: { supplier: ["read"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    return context.db.query.supplier.findMany({
      where: statusWhere("supplier", input.status),
    });
  });
