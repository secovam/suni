import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredient } from "@suni/db/schema/ingredients";
import {
  purchase,
  purchaseOrder,
  purchaseOrderItem,
} from "@suni/db/schema/purchase-orders";
import { ingredientSupplierUpdateSchema } from "@suni/db/validation/ingredient-suppliers";
import { toBasePrice } from "@suni/db/validation/units";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { activeSupplierIdsSql } from "../../util/status";

export const update = protectedProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(ingredientSupplierUpdateSchema)
  .handler(async ({ input, context, errors }) => {
    const { id: userId } = context.session.user;

    const { success } = await context.auth.api.userHasPermission({
      body: {
        userId,
        permissions: { ingredient: ["update"] },
      },
    });

    if (!success) {
      throw errors.FORBIDDEN();
    }

    return context.db.transaction(async (tx) => {
      // Keep repricing ordered with purchase creation, editing and sending.
      await tx.execute(sql`lock table ${purchase} in share row exclusive mode`);

      const [updated] = await tx
        .update(ingredientSupplier)
        .set({
          price: sql`case when ${ingredient.unit} = 'piece'
          then ${toBasePrice(input.price, "piece")}::numeric
          else ${toBasePrice(input.price, "g")}::numeric end`,
          modifiedBy: userId,
        })
        .from(ingredient)
        .where(
          and(
            eq(ingredientSupplier.id, input.id),
            isNull(ingredientSupplier.archived),
            eq(ingredientSupplier.ingredientId, ingredient.id),
            isNull(ingredient.archived),
            inArray(ingredientSupplier.supplierId, activeSupplierIdsSql(tx))
          )
        )
        .returning({
          id: ingredientSupplier.id,
          price: ingredientSupplier.price,
        });

      if (!updated) {
        throw errors.NOT_FOUND({
          message:
            "La oferta no existe, o ella, su ingrediente o su proveedor están archivados",
        });
      }

      const openOrders = tx
        .select({ id: purchaseOrder.id })
        .from(purchaseOrder)
        .innerJoin(purchase, eq(purchaseOrder.purchaseId, purchase.id))
        .where(
          and(
            isNull(purchaseOrder.cancelledAt),
            updated.price === null
              ? eq(purchase.status, "draft")
              : inArray(purchase.status, ["draft", "generated"])
          )
        );

      await tx
        .update(purchaseOrderItem)
        .set({ unitPrice: updated.price })
        .where(
          and(
            eq(purchaseOrderItem.offerId, input.id),
            isNull(purchaseOrderItem.presentationId),
            inArray(purchaseOrderItem.purchaseOrderId, openOrders),
            sql`${purchaseOrderItem.unitPrice} is distinct from ${updated.price}::numeric`
          )
        );

      return { id: updated.id };
    });
  });
