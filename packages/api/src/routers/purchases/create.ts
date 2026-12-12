import { createId } from "@paralleldrive/cuid2";
import { purchase } from "@suni/db/schema/purchase-orders";
import { purchaseSaveSchema } from "@suni/db/validation/purchase-orders";

import { adminProcedure } from "../../index";
import { prepareOrders, saveOrders } from "./write-orders";

export const create = adminProcedure
  .route({ method: "POST", path: "/" })
  .input(purchaseSaveSchema)
  .handler(({ input: { items, ...fields }, context }) =>
    context.db.transaction(async (tx) => {
      // Validate items before inserting so a failed request does not burn a CG folio.
      const prepared = await prepareOrders(tx, items, fields.status);
      const id = createId();

      await tx.insert(purchase).values({
        ...fields,
        id,
        createdBy: context.userId,
        modifiedBy: context.userId,
      });

      await saveOrders(tx, id, prepared);

      return { id };
    })
  );
