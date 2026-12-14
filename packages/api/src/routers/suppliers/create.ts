import { supplier } from "@suni/db/schema/suppliers";
import { supplierSchema } from "@suni/db/validation/suppliers";

import { protectedProcedure } from "../../index";

export const create = protectedProcedure
  .meta({ permissions: { supplier: ["create"] } })
  .route({ method: "POST", path: "/" })
  .input(supplierSchema)
  .handler(async ({ input, context }) => {
    const { id: userId } = context.session.user;

    const [created] = await context.db
      .insert(supplier)
      .values({ ...input, modifiedBy: userId })
      .returning({ id: supplier.id });

    return created;
  });
