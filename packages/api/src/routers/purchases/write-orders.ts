import { ORPCError } from "@orpc/server";
import { createId } from "@paralleldrive/cuid2";
import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredient } from "@suni/db/schema/ingredients";
import {
  purchaseOrder,
  purchaseOrderItem,
} from "@suni/db/schema/purchase-orders";
import { supplier } from "@suni/db/schema/suppliers";
import type { purchaseSaveSchema } from "@suni/db/validation/purchase-orders";
import { toBasePrice, toBaseQuantity } from "@suni/db/validation/units";
import { and, eq, inArray, isNull, notInArray } from "drizzle-orm";
import type { z } from "zod";

import type { Context } from "../../context";

type Transaction = Parameters<Parameters<Context["db"]["transaction"]>[0]>[0];

type Items = z.output<typeof purchaseSaveSchema>["items"];

function findActiveOffers(tx: Transaction, offerIds: string[]) {
  return tx
    .select({
      id: ingredientSupplier.id,
      ingredientId: ingredient.id,
      ingredientName: ingredient.name,
      unit: ingredient.unit,
      supplierId: supplier.id,
      supplierName: supplier.name,
      supplierRfc: supplier.rfc,
    })
    .from(ingredientSupplier)
    .innerJoin(ingredient, eq(ingredientSupplier.ingredientId, ingredient.id))
    .innerJoin(supplier, eq(ingredientSupplier.supplierId, supplier.id))
    .where(
      and(
        inArray(ingredientSupplier.id, offerIds),
        isNull(ingredientSupplier.archived),
        isNull(ingredient.archived),
        isNull(supplier.archived)
      )
    )
    .for("share");
}

// Orders of suppliers still in the purchase are kept, so editing a draft
// does not burn their folios.
export async function writeOrders(
  tx: Transaction,
  purchaseId: string,
  items: Items
) {
  const offers = await findActiveOffers(
    tx,
    items.map(({ offerId }) => offerId)
  );

  const offerById = new Map(offers.map((offer) => [offer.id, offer]));

  const lines = items.map((item) => {
    const offer = offerById.get(item.offerId);

    if (!offer) {
      throw new ORPCError("BAD_REQUEST", {
        message:
          "Una o más ofertas, ingredientes o proveedores no existen o están archivados",
      });
    }

    return { ...item, offer };
  });

  const ingredientIds = new Set<string>();

  // The unique index backs this up; checking first gives a readable error.
  for (const { offer } of lines) {
    if (ingredientIds.has(offer.ingredientId)) {
      throw new ORPCError("BAD_REQUEST", {
        message: `Cada ingrediente solo puede ir una vez por compra: ${offer.ingredientName}`,
      });
    }

    ingredientIds.add(offer.ingredientId);
  }

  const supplierIds = [...new Set(offers.map(({ supplierId }) => supplierId))];

  const existing = await tx
    .select({ id: purchaseOrder.id, supplierId: purchaseOrder.supplierId })
    .from(purchaseOrder)
    .where(eq(purchaseOrder.purchaseId, purchaseId));

  if (existing.length > 0) {
    await tx.delete(purchaseOrderItem).where(
      inArray(
        purchaseOrderItem.purchaseOrderId,
        existing.map(({ id }) => id)
      )
    );

    await tx
      .delete(purchaseOrder)
      .where(
        and(
          eq(purchaseOrder.purchaseId, purchaseId),
          notInArray(purchaseOrder.supplierId, supplierIds)
        )
      );

    await tx
      .update(purchaseOrder)
      .set({ supplierName: supplier.name, supplierRfc: supplier.rfc })
      .from(supplier)
      .where(
        and(
          eq(purchaseOrder.purchaseId, purchaseId),
          eq(purchaseOrder.supplierId, supplier.id)
        )
      );
  }

  const orderIds = new Map(
    existing.map(({ id, supplierId }) => [supplierId, id])
  );

  const newOrders: (typeof purchaseOrder.$inferInsert)[] = [];

  const rows = lines.map(({ offer, quantity, unitPrice }) => {
    let orderId = orderIds.get(offer.supplierId);

    if (orderId === undefined) {
      orderId = createId();
      orderIds.set(offer.supplierId, orderId);
      newOrders.push({
        id: orderId,
        purchaseId,
        supplierId: offer.supplierId,
        supplierName: offer.supplierName,
        supplierRfc: offer.supplierRfc,
      });
    }

    return {
      purchaseOrderId: orderId,
      purchaseId,
      offerId: offer.id,
      ingredientId: offer.ingredientId,
      ingredientName: offer.ingredientName,
      unit: offer.unit,
      quantity: toBaseQuantity(quantity, offer.unit),
      unitPrice: toBasePrice(unitPrice, offer.unit),
    };
  });

  if (newOrders.length > 0) {
    await tx.insert(purchaseOrder).values(newOrders);
  }

  await tx.insert(purchaseOrderItem).values(rows);
}
