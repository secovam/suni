import { branch } from "@suni/db/schema/branches";
import { customer } from "@suni/db/schema/customers";
import { createBranchSchema } from "@suni/db/validation/branches";
import { and, eq, isNull } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const create = protectedProcedure
  .meta({ permissions: { branch: ["create"] } })
  .route({ method: "POST", path: "/" })
  .input(createBranchSchema)
  .handler(({ input, context, errors }) => {
    const { id: userId } = context.session.user;
    const canReadAllCustomers = context.can({ customer: ["read:all"] });

    return context.db.transaction(async (tx) => {
      const [parent] = await tx
        .select({ id: customer.id })
        .from(customer)
        .where(
          and(
            eq(customer.id, input.customerId),
            isNull(customer.archived),
            canReadAllCustomers ? undefined : eq(customer.sellerId, userId)
          )
        )
        .for("share");

      if (!parent) {
        throw errors.NOT_FOUND({
          message: "El cliente no existe o está archivado",
        });
      }

      const [created] = await tx
        .insert(branch)
        .values({ ...input, sellerId: userId, modifiedBy: userId })
        .returning({ id: branch.id });

      return created;
    });
  });
