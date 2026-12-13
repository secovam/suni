import { contact } from "@suni/db/schema/contacts";
import { createContactSchema } from "@suni/db/validation/contacts";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const create = protectedProcedure
  .route({ method: "POST", path: "/" })
  .input(createContactSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success: canCreate } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { contact: ["create"] },
      },
    });

    if (!canCreate) {
      throw errors.FORBIDDEN();
    }

    const { success: canReadAllBranches } =
      await context.auth.api.userHasPermission({
        body: {
          userId,
          permissions: { branch: ["read:all"] },
        },
      });

    const parent = await context.db.query.branch.findFirst({
      where: {
        AND: [
          { id: input.branchId, customerId: input.customerId },
          statusWhere("branch", "active"),
          canReadAllBranches ? {} : { sellerId: userId },
        ],
      },
      columns: { id: true },
    });

    if (!parent) {
      throw errors.NOT_FOUND({
        message:
          "La sucursal no existe, no pertenece al cliente, o ella o su cliente están archivados",
      });
    }

    const [created] = await context.db
      .insert(contact)
      .values({ ...input, modifiedBy: userId })
      .returning({ id: contact.id });

    return created;
  });
