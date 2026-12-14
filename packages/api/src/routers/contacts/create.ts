import { branch } from "@suni/db/schema/branches";
import { contact } from "@suni/db/schema/contacts";
import { customer } from "@suni/db/schema/customers";
import { createContactSchema } from "@suni/db/validation/contacts";
import { and, eq, isNull } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const create = protectedProcedure
  .meta({ permissions: { contact: ["create"] } })
  .route({ method: "POST", path: "/" })
  .input(createContactSchema)
  .handler(({ input, context, errors }) => {
    const { id: userId } = context.session.user;
    const canReadAllBranches = context.can({ branch: ["read:all"] });

    return context.db.transaction(async (tx) => {
      const [parent] = await tx
        .select({ id: branch.id })
        .from(branch)
        .innerJoin(customer, eq(branch.customerId, customer.id))
        .where(
          and(
            eq(branch.id, input.branchId),
            eq(branch.customerId, input.customerId),
            isNull(branch.archived),
            isNull(customer.archived),
            canReadAllBranches ? undefined : eq(branch.sellerId, userId)
          )
        )
        .for("share");

      if (!parent) {
        throw errors.NOT_FOUND({
          message:
            "La sucursal no existe, no pertenece al cliente, o ella o su cliente están archivados",
        });
      }

      const [created] = await tx
        .insert(contact)
        .values({ ...input, modifiedBy: userId })
        .returning({ id: contact.id });

      return created;
    });
  });
