import { customer } from "@suni/db/schema/customers";
import { customerSchema } from "@suni/db/validation/customers";

import { protectedProcedure } from "../../index";

export const create = protectedProcedure
  .route({ method: "POST", path: "/" })
  .input(customerSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { customer: ["create"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    const [created] = await context.db
      .insert(customer)
      .values({ ...input, sellerId: userId, modifiedBy: userId })
      .returning({ id: customer.id });

    return created;
  });
