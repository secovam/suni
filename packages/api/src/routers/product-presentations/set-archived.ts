import { productPresentation } from "@suni/db/schema/product-presentations";
import { productPresentationArchiveSchema } from "@suni/db/validation/product-presentations";
import { and, eq, inArray } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { archivedValue } from "../../util/status";
import { activeParentIds } from "./active-parent";

export const setArchived = protectedProcedure
  .meta({ permissions: { product: ["archive"] } })
  .route({ method: "POST", path: "/{id}/archived" })
  .input(productPresentationArchiveSchema)
  .handler(async ({ input, context, errors }) => {
    const [updated] = await context.db
      .update(productPresentation)
      .set({
        archived: archivedValue(productPresentation.archived, input.archived),
        modifiedBy: context.session.user.id,
      })
      .where(
        and(
          eq(productPresentation.id, input.id),
          inArray(productPresentation.productId, activeParentIds(context.db))
        )
      )
      .returning({ id: productPresentation.id });

    if (!updated) {
      throw errors.NOT_FOUND({
        message: "La presentación no existe o su producto está archivado",
      });
    }

    return updated;
  });
