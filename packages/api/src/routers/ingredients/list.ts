import { ingredientListSchema } from "@suni/db/validation/ingredients";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";
import { withActiveOffers } from "./offers";
import { unitLockedSql } from "./unit-lock";

export const list = protectedProcedure
  .meta({ permissions: { ingredient: ["read"] } })
  .route({ method: "GET", path: "/" })
  .input(ingredientListSchema)
  .handler(({ input, context }) =>
    context.db.query.ingredient.findMany({
      where: statusWhere("ingredient", input.status),
      orderBy: { name: "asc", id: "asc" },
      with: withActiveOffers,
      // The grid opens the same edit form as the detail page.
      extras: { unitLocked: (table) => unitLockedSql(table.id) },
    })
  );
