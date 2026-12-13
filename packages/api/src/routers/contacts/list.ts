import { CUSTOMER_STATUSES } from "@suni/db/schema/customer-enums";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const list = protectedProcedure
  .route({ method: "GET", path: "/" })
  .input(
    z.object({
      customerId: z.string().optional(),
      branchId: z.string().optional(),
      status: z.enum(CUSTOMER_STATUSES).default("active"),
    })
  )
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

    return context.db.query.contact.findMany({
      where: {
        AND: [
          statusWhere("contact", input.status),
          { customerId: input.customerId, branchId: input.branchId },
          canReadAll ? {} : { branch: { sellerId: userId } },
        ],
      },
      columns: canReadAll ? undefined : { modifiedBy: false },
      with: {
        branch: { columns: { id: true, name: true, archived: true } },
        customer: { columns: { id: true, name: true, archived: true } },
      },
    });
  });
