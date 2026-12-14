import { customer } from "@suni/db/schema/customers";
import { customerSchema } from "@suni/db/validation/customers";

import { protectedProcedure } from "../../index";

export const create = protectedProcedure
  .meta({ permissions: { customer: ["create"] } })
  .route({ method: "POST", path: "/" })
  .input(customerSchema)
  .handler(async ({ input, context }) => {
    const { id: userId } = context.session.user;

    const [created] = await context.db
      .insert(customer)
      .values({ ...input, sellerId: userId, modifiedBy: userId })
      .returning({ id: customer.id });

    return created;
  });
