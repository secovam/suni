import { CUSTOMER_STATUSES } from "@suni/db/schema/customer-enums";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const list = protectedProcedure
  .route({ method: "GET", path: "/" })
  .input(
    z.object({
      customerId: z.string().optional(),
      status: z.enum(CUSTOMER_STATUSES).default("active"),
    })
  )
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success: canRead } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { branch: ["read"] },
      },
    });

    if (!canRead) {
      throw errors.FORBIDDEN();
    }

    const { success: canReadAll } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { branch: ["read:all"] },
      },
    });

    if (canReadAll) {
      return context.db.query.branch.findMany({
        where: {
          AND: [
            statusWhere("branch", input.status),
            { customerId: input.customerId },
          ],
        },
        with: {
          customer: { columns: { id: true, name: true, archived: true } },
          seller: { columns: { id: true, name: true } },
        },
      });
    }

    const rows = await context.db.query.branch.findMany({
      where: {
        AND: [
          statusWhere("branch", input.status),
          { sellerId: userId },
          { customerId: input.customerId },
        ],
      },
      columns: { sellerId: false, modifiedBy: false },
      with: {
        customer: { columns: { id: true, name: true, archived: true } },
      },
    });

    return rows.map((row) => ({ ...row, seller: null }));
  });
