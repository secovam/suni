import { branch } from "@suni/db/schema/branches";
import { createBranchSchema } from "@suni/db/validation/branches";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const create = protectedProcedure
  .route({ method: "POST", path: "/" })
  .input(createBranchSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success: canCreate } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { branch: ["create"] },
      },
    });

    if (!canCreate) {
      throw errors.FORBIDDEN();
    }

    const { success: canReadAllCustomers } =
      await context.auth.api.userHasPermission({
        body: {
          userId,
          permissions: { customer: ["read:all"] },
        },
      });

    const parent = await context.db.query.customer.findFirst({
      where: {
        AND: [
          { id: input.customerId },
          statusWhere("customer", "active"),
          canReadAllCustomers ? {} : { sellerId: userId },
        ],
      },
      columns: { id: true },
    });

    if (!parent) {
      throw errors.NOT_FOUND({
        message: "El cliente no existe o está archivado",
      });
    }

    const [created] = await context.db
      .insert(branch)
      .values({ ...input, sellerId: userId, modifiedBy: userId })
      .returning({ id: branch.id });

    return created;
  });
