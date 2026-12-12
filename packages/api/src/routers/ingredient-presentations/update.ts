import { ORPCError } from "@orpc/server";
import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredient } from "@suni/db/schema/ingredients";
import {
  purchase,
  purchaseOrder,
  purchaseOrderItem,
} from "@suni/db/schema/purchase-orders";
import {
  ingredientPresentationUpdateSchema,
  presentationLabel,
} from "@suni/db/validation/ingredient-presentations";
import { isWholeNumber } from "@suni/db/validation/units";
import { and, eq, inArray, isNull, ne, or, sql } from "drizzle-orm";

import { adminProcedure } from "../../index";
import { isUniqueViolation } from "../../util/db-errors";
import { activeIngredientIdsSql } from "../../util/status";

export const update = adminProcedure
  .route({ method: "PATCH", path: "/{id}" })
  .input(ingredientPresentationUpdateSchema)
  .handler(async ({ input: { id, ...fields }, context, errors }) => {
    try {
      return await context.db.transaction(async (tx) => {
        // Keep repricing ordered with purchase creation, editing and sending.
        await tx.execute(
          sql`lock table ${purchase} in share row exclusive mode`
        );

        const [updated] = await tx
          .update(ingredientPresentation)
          .set({ ...fields, modifiedBy: context.userId })
          .where(
            and(
              eq(ingredientPresentation.id, id),
              isNull(ingredientPresentation.archived),
              inArray(
                ingredientPresentation.ingredientId,
                activeIngredientIdsSql(tx)
              )
            )
          )
          .returning({
            id: ingredientPresentation.id,
            ingredientId: ingredientPresentation.ingredientId,
          });

        if (!updated) {
          throw errors.NOT_FOUND({
            message:
              "La presentación o su ingrediente no existe o está archivado",
          });
        }

        const [parent] = await tx
          .select({ unit: ingredient.unit })
          .from(ingredient)
          .where(eq(ingredient.id, updated.ingredientId));

        if (!parent) {
          throw errors.NOT_FOUND({
            message:
              "La presentación o su ingrediente no existe o está archivado",
          });
        }

        if (parent.unit === "piece" && !isWholeNumber(fields.content)) {
          throw new ORPCError("BAD_REQUEST", {
            message: "Indica un número entero de piezas",
          });
        }

        const label = presentationLabel(fields, parent.unit);

        const openOrders = tx
          .select({ id: purchaseOrder.id })
          .from(purchaseOrder)
          .innerJoin(purchase, eq(purchaseOrder.purchaseId, purchase.id))
          .where(
            and(
              isNull(purchaseOrder.cancelledAt),
              inArray(purchase.status, ["draft", "generated"])
            )
          );

        await tx
          .update(purchaseOrderItem)
          .set({ unitPrice: fields.price, presentationLabel: label })
          .where(
            and(
              eq(purchaseOrderItem.presentationId, id),
              inArray(purchaseOrderItem.purchaseOrderId, openOrders),
              or(
                sql`${purchaseOrderItem.unitPrice} is distinct from ${fields.price}::numeric`,
                ne(purchaseOrderItem.presentationLabel, label)
              )
            )
          );

        return { id: updated.id };
      });
    } catch (error) {
      if (error instanceof Error && isUniqueViolation(error)) {
        throw new ORPCError("CONFLICT", {
          message: "Ya existe una presentación con ese nombre",
        });
      }

      throw error;
    }
  });
