import { ingredientListSchema } from "@suni/db/validation/ingredients";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";
import { withActiveOffers } from "./offers";

export const list = protectedProcedure
  .route({ method: "GET", path: "/" })
  .input(ingredientListSchema)
  .handler(({ input, context }) =>
    context.db.query.ingredient.findMany({
      where: statusWhere("ingredient", input.status),
      with: withActiveOffers,
    })
  );
