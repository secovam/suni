import { CUSTOMER_STATUSES } from "@suni/db/schema/customer-enums";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const list = protectedProcedure
  .meta({ permissions: { branch: ["read"] } })
  .route({ method: "GET", path: "/" })
  .input(
    z.object({
      customerId: z.string().optional(),
      status: z.enum(CUSTOMER_STATUSES).default("active"),
    })
  )
  .handler(async ({ input, context }) => {
    const { id: userId } = context.session.user;

    if (context.can({ branch: ["read:all"] })) {
      return context.db.query.branch.findMany({
        where: {
          AND: [
            statusWhere("branch", input.status),
            { customerId: input.customerId },
          ],
        },
        orderBy: { name: "asc", id: "asc" },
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
      orderBy: { name: "asc", id: "asc" },
      columns: { sellerId: false, modifiedBy: false },
      with: {
        customer: { columns: { id: true, name: true, archived: true } },
      },
    });

    return rows.map((row) => ({ ...row, seller: null }));
  });
