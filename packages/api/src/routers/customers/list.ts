import { CUSTOMER_STATUSES } from "@suni/db/schema/customer-enums";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const list = protectedProcedure
  .meta({ permissions: { customer: ["read"] } })
  .route({ method: "GET", path: "/" })
  .input(z.object({ status: z.enum(CUSTOMER_STATUSES).default("active") }))
  .handler(async ({ input, context }) => {
    const { id: userId } = context.session.user;

    const { success: canReadAll } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { customer: ["read:all"] },
      },
    });

    if (canReadAll) {
      return context.db.query.customer.findMany({
        where: statusWhere("customer", input.status),
        with: { seller: { columns: { id: true, name: true } } },
      });
    }

    const rows = await context.db.query.customer.findMany({
      where: {
        AND: [statusWhere("customer", input.status), { sellerId: userId }],
      },
      columns: { sellerId: false, modifiedBy: false },
    });

    return rows.map((row) => ({ ...row, seller: null }));
  });
