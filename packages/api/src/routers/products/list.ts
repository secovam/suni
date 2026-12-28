import { productListSchema } from "@suni/db/validation/products";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const list = protectedProcedure
  .meta({ permissions: { product: ["read"] } })
  .route({ method: "GET", path: "/" })
  .input(productListSchema)
  .handler(({ input, context }) =>
    context.db.query.product.findMany({
      where: statusWhere("product", input.status),
      orderBy: { name: "asc" },
    })
  );
