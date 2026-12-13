import { createId } from "@paralleldrive/cuid2";
import { purchase } from "@suni/db/schema/purchase-orders";
import { purchaseSaveSchema } from "@suni/db/validation/purchase-orders";

import { protectedProcedure } from "../../index";
import { prepareOrders, saveOrders } from "./write-orders";

export const create = protectedProcedure
  .route({ method: "POST", path: "/" })
  .input(purchaseSaveSchema)
  .handler(async ({ input: { items, ...fields }, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { purchase: ["create"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    return context.db.transaction(async (tx) => {
      // Validate items before inserting so a failed request does not burn a CG folio.
      const prepared = await prepareOrders(tx, items, fields.status);
      const id = createId();

      await tx.insert(purchase).values({
        ...fields,
        id,
        createdBy: userId,
        modifiedBy: userId,
      });

      await saveOrders(tx, id, prepared);

      return { id };
    });
  });
