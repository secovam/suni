import { ORPCError } from "@orpc/server";
import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredientPriceHistory } from "@suni/db/schema/ingredient-price-history";
import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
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
import { and, eq, exists, inArray, isNull, ne, or, sql } from "drizzle-orm";

import { protectedProcedure } from "../../index";
import { isUniqueViolation } from "../../util/db-errors";
import { activeSupplierIdsSql } from "../../util/status";
import { resolvePresentationOffer } from "./resolve-offer";

export const update = protectedProcedure
  .meta({ permissions: { ingredient: ["update"] } })
  .route({ method: "PATCH", path: "/{id}" })
  .input(ingredientPresentationUpdateSchema)
  .handler(
    async ({ input: { id, supplierId, ...fields }, context, errors }) => {
      const { id: userId } = context.session.user;

      try {
        return await context.db.transaction(async (tx) => {
          // Keep repricing ordered with purchase creation, editing and sending.
          await tx.execute(
            sql`lock table ${purchase} in share row exclusive mode`
          );

          const [previous] = await tx
            .select({
              price: ingredientPresentation.price,
              content: ingredientPresentation.content,
              ingredientId: ingredientPresentation.ingredientId,
              offerId: ingredientPresentation.offerId,
            })
            .from(ingredientPresentation)
            .where(eq(ingredientPresentation.id, id))
            .for("update");

          if (!previous) {
            throw errors.NOT_FOUND({ message: "La presentación no existe" });
          }

          const offerId =
            previous.offerId ??
            (await resolvePresentationOffer(
              tx,
              previous.ingredientId,
              supplierId,
              userId
            ));

          const activeOffer = tx
            .select({ id: ingredientSupplier.id })
            .from(ingredientSupplier)
            .where(
              and(
                eq(ingredientSupplier.id, offerId),
                eq(ingredientSupplier.supplierId, supplierId),
                isNull(ingredientSupplier.archived),
                inArray(ingredientSupplier.supplierId, activeSupplierIdsSql(tx))
              )
            );

          const [updated] = await tx
            .update(ingredientPresentation)
            .set({ ...fields, offerId, modifiedBy: userId })
            .from(ingredient)
            .where(
              and(
                eq(ingredientPresentation.id, id),
                isNull(ingredientPresentation.archived),
                eq(ingredientPresentation.ingredientId, ingredient.id),
                isNull(ingredient.archived),
                exists(activeOffer)
              )
            )
            .returning({
              id: ingredientPresentation.id,
              ingredientId: ingredientPresentation.ingredientId,
              content: ingredientPresentation.content,
              price: ingredientPresentation.price,
              unit: ingredient.unit,
            });

          if (!updated) {
            throw errors.NOT_FOUND({
              message:
                "La presentación, su ingrediente o el proveedor asignado no están disponibles",
            });
          }

          if (updated.unit === "piece" && !isWholeNumber(fields.content)) {
            throw new ORPCError("BAD_REQUEST", {
              message: "Indica un número entero de piezas",
            });
          }

          if (
            previous.price !== updated.price ||
            previous.content !== updated.content ||
            previous.offerId !== offerId
          ) {
            await tx.insert(ingredientPriceHistory).values({
              ingredientId: updated.ingredientId,
              offerId,
              presentationId: id,
              content: updated.content,
              price: updated.price,
              modifiedBy: userId,
            });
          }

          const label = presentationLabel(fields, updated.unit);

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
    }
  );
