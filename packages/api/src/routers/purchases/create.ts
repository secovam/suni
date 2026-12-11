import { createId } from "@paralleldrive/cuid2";
import { purchase } from "@suni/db/schema/purchase-orders";
import { purchaseSaveSchema } from "@suni/db/validation/purchase-orders";

import { adminProcedure } from "../../index";
import { writeOrders } from "./write-orders";

export const create = adminProcedure
  .route({ method: "POST", path: "/" })
  .input(purchaseSaveSchema)
  .handler(({ input: { items, ...fields }, context }) =>
    context.db.transaction(async (tx) => {
      const id = createId();

      await tx.insert(purchase).values({
        ...fields,
        id,
        createdBy: context.userId,
        modifiedBy: context.userId,
      });

      await writeOrders(tx, id, items, fields.status);

      return { id };
    })
  );
