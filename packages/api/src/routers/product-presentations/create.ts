import { ORPCError } from "@orpc/server";
import { productPresentation } from "@suni/db/schema/product-presentations";
import { product } from "@suni/db/schema/products";
import { productPresentationSchema } from "@suni/db/validation/product-presentations";
import { and, eq, isNull } from "drizzle-orm";

import { protectedProcedure } from "../../index";

export const create = protectedProcedure
  .meta({ permissions: { product: ["create"] } })
  .route({ method: "POST", path: "/" })
  .input(productPresentationSchema)
  .handler(({ input, context, errors }) =>
    context.db.transaction(async (tx) => {
      const [parent] = await tx
        .select({ id: product.id })
        .from(product)
        .where(and(eq(product.id, input.productId), isNull(product.archived)))
        .for("share");

      if (!parent) {
        throw errors.NOT_FOUND({
          message: "El producto no existe o está archivado",
        });
      }

      const [created] = await tx
        .insert(productPresentation)
        .values({ ...input, modifiedBy: context.session.user.id })
        .onConflictDoNothing()
        .returning({ id: productPresentation.id });

      if (!created) {
        throw new ORPCError("CONFLICT", {
          message: "Ya existe una presentación con ese nombre",
        });
      }

      return created;
    })
  );
