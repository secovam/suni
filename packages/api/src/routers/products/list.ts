import { productListSchema } from "@suni/db/validation/products";

import { adminProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const list = adminProcedure
  .route({ method: "GET", path: "/" })
  .input(productListSchema)
  .handler(({ input, context }) =>
    context.db.query.product.findMany({
      where: statusWhere("product", input.status),
      orderBy: { name: "asc" },
    })
  );
