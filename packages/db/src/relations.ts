import { defineRelations, defineRelationsPart } from "drizzle-orm";

import {
  account,
  authRelations,
  session,
  user,
  verification,
} from "./schema/auth";
import { branch } from "./schema/branches";
import { contact } from "./schema/contacts";
import { customer } from "./schema/customers";
import { ingredientPresentation } from "./schema/ingredient-presentations";
import { ingredientSupplier } from "./schema/ingredient-suppliers";
import { ingredient } from "./schema/ingredients";
import { productPresentation } from "./schema/product-presentations";
import { product } from "./schema/products";
import {
  purchase,
  purchaseOrder,
  purchaseOrderItem,
} from "./schema/purchase-orders";
import { supplier } from "./schema/suppliers";

const customerRelations = defineRelationsPart({ customer, user }, (r) => ({
  customer: {
    seller: r.one.user({
      from: r.customer.sellerId,
      to: r.user.id,
      optional: false,
    }),
  },
}));

const branchRelations = defineRelationsPart(
  { branch, contact, customer, user },
  (r) => ({
    branch: {
      customer: r.one.customer({
        from: r.branch.customerId,
        to: r.customer.id,
        optional: false,
      }),
      seller: r.one.user({
        from: r.branch.sellerId,
        to: r.user.id,
        optional: false,
      }),
      contacts: r.many.contact({
        from: r.branch.id,
        to: r.contact.branchId,
      }),
    },
  })
);

const contactRelations = defineRelationsPart(
  { branch, contact, customer },
  (r) => ({
    contact: {
      customer: r.one.customer({
        from: r.contact.customerId,
        to: r.customer.id,
        optional: false,
      }),
      branch: r.one.branch({
        from: r.contact.branchId,
        to: r.branch.id,
      }),
    },
  })
);

const ingredientRelations = defineRelationsPart(
  { ingredient, ingredientPresentation, ingredientSupplier, supplier },
  (r) => ({
    ingredient: {
      presentations: r.many.ingredientPresentation({
        from: r.ingredient.id,
        to: r.ingredientPresentation.ingredientId,
      }),
      offers: r.many.ingredientSupplier({
        from: r.ingredient.id,
        to: r.ingredientSupplier.ingredientId,
      }),
    },
    supplier: {
      offers: r.many.ingredientSupplier({
        from: r.supplier.id,
        to: r.ingredientSupplier.supplierId,
      }),
    },
    ingredientSupplier: {
      ingredient: r.one.ingredient({
        from: r.ingredientSupplier.ingredientId,
        to: r.ingredient.id,
        optional: false,
      }),
      supplier: r.one.supplier({
        from: r.ingredientSupplier.supplierId,
        to: r.supplier.id,
        optional: false,
      }),
    },
  })
);

const productRelations = defineRelationsPart(
  { product, productPresentation },
  (r) => ({
    product: {
      presentations: r.many.productPresentation({
        from: r.product.id,
        to: r.productPresentation.productId,
      }),
    },
  })
);

const purchaseRelations = defineRelationsPart(
  {
    ingredientSupplier,
    purchase,
    purchaseOrder,
    purchaseOrderItem,
    supplier,
    user,
  },
  (r) => ({
    purchase: {
      createdByUser: r.one.user({
        from: r.purchase.createdBy,
        to: r.user.id,
        optional: false,
      }),
      modifiedByUser: r.one.user({
        from: r.purchase.modifiedBy,
        to: r.user.id,
        optional: false,
      }),
      orders: r.many.purchaseOrder({
        from: r.purchase.id,
        to: r.purchaseOrder.purchaseId,
      }),
    },
    purchaseOrder: {
      purchase: r.one.purchase({
        from: r.purchaseOrder.purchaseId,
        to: r.purchase.id,
        optional: false,
      }),
      supplier: r.one.supplier({
        from: r.purchaseOrder.supplierId,
        to: r.supplier.id,
        optional: false,
      }),
      items: r.many.purchaseOrderItem({
        from: r.purchaseOrder.id,
        to: r.purchaseOrderItem.purchaseOrderId,
      }),
    },
    purchaseOrderItem: {
      purchaseOrder: r.one.purchaseOrder({
        from: r.purchaseOrderItem.purchaseOrderId,
        to: r.purchaseOrder.id,
        optional: false,
      }),
      offer: r.one.ingredientSupplier({
        from: r.purchaseOrderItem.offerId,
        to: r.ingredientSupplier.id,
        optional: false,
      }),
    },
  })
);

export const relations = {
  ...defineRelations({
    account,
    session,
    user,
    verification,
    customer,
    branch,
    contact,
    ingredient,
    ingredientPresentation,
    ingredientSupplier,
    purchase,
    purchaseOrder,
    purchaseOrderItem,
    supplier,
    product,
    productPresentation,
  }),
  ...authRelations,
  ...customerRelations,
  ...branchRelations,
  ...contactRelations,
  ...ingredientRelations,
  ...purchaseRelations,
  ...productRelations,
};
