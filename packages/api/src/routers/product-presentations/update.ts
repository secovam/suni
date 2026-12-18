import { ORPCError } from "@orpc/server";
import { productPresentation } from "@suni/db/schema/product-presentations";
import { productPresentationUpdateSchema } from "@suni/db/validation/product-presentations";
import { and, eq, inArray, isNull } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { isUniqueViolation } from "../../util/db-errors";
import { activeParentIds } from "./active-parent";

export const update = protectedProcedure
  .meta({ permissions: { product: ["update"] } })
  .route({ method: "PATCH", path: "/{id}" })
  .input(productPresentationUpdateSchema)
  .handler(async ({ input: { id, ...fields }, context, errors }) => {
    try {
      const [updated] = await context.db
        .update(productPresentation)
        .set({ ...fields, modifiedBy: context.session.user.id })
        .where(
          and(
            eq(productPresentation.id, id),
            isNull(productPresentation.archived),
            inArray(productPresentation.productId, activeParentIds(context.db))
          )
        )
        .returning({ id: productPresentation.id });

      if (!updated) {
        throw errors.NOT_FOUND({
          message: "La presentación o su producto no existe o está archivado",
        });
      }

      return updated;
    } catch (error) {
      if (error instanceof Error && isUniqueViolation(error)) {
        throw new ORPCError("CONFLICT", {
          message: "Ya existe una presentación con ese nombre",
        });
      }

      throw error;
    }
  });
