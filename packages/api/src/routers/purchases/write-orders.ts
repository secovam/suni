import { ORPCError } from "@orpc/server";
import { createId } from "@paralleldrive/cuid2";
import { ingredientPresentation } from "@suni/db/schema/ingredient-presentations";
import { ingredientSupplier } from "@suni/db/schema/ingredient-suppliers";
import { ingredient } from "@suni/db/schema/ingredients";
import {
  purchaseOrder,
  purchaseOrderItem,
} from "@suni/db/schema/purchase-orders";
import { supplier } from "@suni/db/schema/suppliers";
import { presentationLabel } from "@suni/db/validation/ingredient-presentations";
import type { purchaseSaveSchema } from "@suni/db/validation/purchase-orders";
import { isWholeNumber, toBaseQuantity } from "@suni/db/validation/units";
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
      price: ingredientSupplier.price,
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

export async function prepareOrders(
  tx: Transaction,
  items: Items,
  status: z.output<typeof purchaseSaveSchema>["status"]
) {
  const offers = await findActiveOffers(
    tx,
    items.map(({ offerId }) => offerId)
  );

  const offerById = new Map(offers.map((offer) => [offer.id, offer]));

  const presentationIds = items.flatMap(({ presentationId }) =>
    presentationId ? [presentationId] : []
  );

  const presentations =
    presentationIds.length === 0
      ? []
      : await tx
          .select({
            id: ingredientPresentation.id,
            ingredientId: ingredientPresentation.ingredientId,
            name: ingredientPresentation.name,
            content: ingredientPresentation.content,
            price: ingredientPresentation.price,
          })
          .from(ingredientPresentation)
          .where(
            and(
              inArray(ingredientPresentation.id, presentationIds),
              isNull(ingredientPresentation.archived)
            )
          )
          .for("share");

  const presentationById = new Map(
    presentations.map((value) => [value.id, value])
  );

  const lines = items.map((item) => {
    const offer = offerById.get(item.offerId);

    if (!offer) {
      throw new ORPCError("BAD_REQUEST", {
        message:
          "Uno o más ingredientes o proveedores no existen o están archivados",
      });
    }

    const presentation = item.presentationId
      ? presentationById.get(item.presentationId)
      : undefined;

    if (
      item.presentationId &&
      presentation?.ingredientId !== offer.ingredientId
    ) {
      throw new ORPCError("BAD_REQUEST", {
        message: "La presentación no está disponible para este ingrediente",
      });
    }

    const unit = presentation ? "piece" : offer.unit;

    if (unit === "piece" && !isWholeNumber(item.quantity)) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Indica un número entero de piezas",
      });
    }

    const unitPrice = presentation?.price ?? offer.price;

    if (status === "generated" && unitPrice === null) {
      throw new ORPCError("BAD_REQUEST", {
        message:
          "Asigna un precio al proveedor del ingrediente antes de generar la orden",
      });
    }

    return { ...item, offer, presentation, unitPrice };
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

  return {
    lines,
    supplierIds: [...new Set(offers.map(({ supplierId }) => supplierId))],
  };
}

type PreparedOrders = Awaited<ReturnType<typeof prepareOrders>>;

// Orders of suppliers still in the purchase are kept, so editing a draft
// does not burn their folios.
export async function saveOrders(
  tx: Transaction,
  purchaseId: string,
  { lines, supplierIds }: PreparedOrders
) {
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

  const rows = lines.map(({ offer, presentation, quantity, unitPrice }) => {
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

    const unit = presentation ? "piece" : offer.unit;

    return {
      purchaseOrderId: orderId,
      purchaseId,
      offerId: offer.id,
      ingredientId: offer.ingredientId,
      ingredientName: offer.ingredientName,
      presentationId: presentation?.id,
      presentationLabel: presentation
        ? presentationLabel(presentation, offer.unit)
        : "",
      unit,
      quantity: toBaseQuantity(quantity, unit),
      unitPrice,
    };
  });

  if (newOrders.length > 0) {
    await tx.insert(purchaseOrder).values(newOrders);
  }

  await tx.insert(purchaseOrderItem).values(rows);
}

export async function writeOrders(
  tx: Transaction,
  purchaseId: string,
  items: Items,
  status: z.output<typeof purchaseSaveSchema>["status"]
) {
  const prepared = await prepareOrders(tx, items, status);

  await saveOrders(tx, purchaseId, prepared);
}
