import { ingredientSupplierListSchema } from "@suni/db/validation/ingredient-suppliers";

import { protectedProcedure } from "../../index";
import { statusWhere } from "../../util/status";

export const list = protectedProcedure
  .route({ method: "GET", path: "/" })
  .input(ingredientSupplierListSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { ingredient: ["read"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    return context.db.query.ingredientSupplier.findMany({
      where: {
        AND: [
          statusWhere("ingredientSupplier", input.status),
          {
            ...(input.ingredientId && { ingredientId: input.ingredientId }),
            ...(input.supplierId && { supplierId: input.supplierId }),
          },
        ],
      },
      columns: {
        id: true,
        ingredientId: true,
        supplierId: true,
        price: true,
        archived: true,
      },
      with: {
        ingredient: {
          columns: {
            id: true,
            name: true,
            unit: true,
            imageUrl: true,
            archived: true,
          },
          with: {
            presentations: {
              where: { archived: { isNull: true } },
              columns: { id: true, name: true, content: true, price: true },
              orderBy: { name: "asc" },
            },
          },
        },
        supplier: { columns: { id: true, name: true, archived: true } },
      },
      orderBy: { createdAt: "asc", id: "asc" },
    });
  });
