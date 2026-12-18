import { product } from "@suni/db/schema/products";
import { productSchema } from "@suni/db/validation/products";

import { protectedProcedure } from "../../index";
import { duplicateProductName } from "./errors";

export const create = protectedProcedure
  .meta({ permissions: { product: ["create"] } })
  .route({ method: "POST", path: "/" })
  .input(productSchema)
  .handler(async ({ input, context }) => {
    const [created] = await context.db
      .insert(product)
      .values({ ...input, modifiedBy: context.session.user.id })
      .onConflictDoNothing()
      .returning({ id: product.id });

    if (!created) {
      throw duplicateProductName();
    }

    return created;
  });
