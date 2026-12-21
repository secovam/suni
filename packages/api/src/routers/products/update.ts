import { product } from "@suni/db/schema/products";
import { productUpdateSchema } from "@suni/db/validation/products";
import { and, eq, isNull } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { isUniqueViolation } from "../../util/db-errors";
import { duplicateProductName } from "./errors";

export const update = protectedProcedure
  .meta({ permissions: { product: ["update"] } })
  .route({ method: "PATCH", path: "/{id}" })
  .input(productUpdateSchema)
  .handler(async ({ input: { id, name }, context, errors }) => {
    try {
      const [updated] = await context.db
        .update(product)
        .set({ name, modifiedBy: context.session.user.id })
        .where(and(eq(product.id, id), isNull(product.archived)))
        .returning({ id: product.id });

      if (!updated) {
        throw errors.NOT_FOUND({
          message: "El producto no existe o está archivado",
        });
      }

      return updated;
    } catch (error) {
      if (error instanceof Error && isUniqueViolation(error)) {
        throw duplicateProductName();
      }

      throw error;
    }
  });
