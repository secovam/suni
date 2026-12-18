import { productIdSchema } from "@suni/db/validation/products";

import { protectedProcedure } from "../../index";

export const get = protectedProcedure
  .meta({ permissions: { product: ["read"] } })
  .route({ method: "GET", path: "/{id}" })
  .input(productIdSchema)
  .handler(async ({ input, context, errors }) => {
    const found = await context.db.query.product.findFirst({
      where: { id: input.id },
      with: {
        presentations: {
          columns: {
            id: true,
            name: true,
            content: true,
            price: true,
            unit: true,
            imageUrl: true,
            archived: true,
          },
          orderBy: { name: "asc" },
        },
      },
    });

    if (!found) {
      throw errors.NOT_FOUND({ message: "El producto no existe" });
    }

    return found.archived ? { ...found, presentations: [] } : found;
  });
