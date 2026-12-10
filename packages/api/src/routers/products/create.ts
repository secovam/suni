import { product } from "@suni/db/schema/products";
import { productSchema } from "@suni/db/validation/products";

import { adminProcedure } from "../../index";
import { duplicateProductName } from "./errors";

export const create = adminProcedure
  .route({ method: "POST", path: "/" })
  .input(productSchema)
  .handler(async ({ input, context }) => {
    const [created] = await context.db
      .insert(product)
      .values({ ...input, modifiedBy: context.userId })
      .onConflictDoNothing()
      .returning({ id: product.id });

    if (!created) {
      throw duplicateProductName();
    }

    return created;
  });
