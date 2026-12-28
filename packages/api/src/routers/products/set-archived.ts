import { product } from "@suni/db/schema/products";
import { productArchiveSchema } from "@suni/db/validation/products";
import { eq } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { archivedValue } from "../../util/status";

export const setArchived = protectedProcedure
  .meta({ permissions: { product: ["archive"] } })
  .route({ method: "POST", path: "/{id}/archived" })
  .input(productArchiveSchema)
  .handler(async ({ input, context, errors }) => {
    const [updated] = await context.db
      .update(product)
      .set({
        archived: archivedValue(product.archived, input.archived),
        modifiedBy: context.session.user.id,
      })
      .where(eq(product.id, input.id))
      .returning({ id: product.id });

    if (!updated) {
      throw errors.NOT_FOUND({ message: "El producto no existe" });
    }

    return updated;
  });
