import { productPresentation } from "@suni/db/schema/product-presentations";
import { product } from "@suni/db/schema/products";
import { and, eq, isNull } from "drizzle-orm";

import type { Context } from "../../context";

export function activeParentIds(db: Context["db"]) {
  // Hold the parent lock until the child write finishes so archiving cannot overtake it.
  return db
    .select({ id: product.id })
    .from(product)
    .where(
      and(
        eq(product.id, productPresentation.productId),
        isNull(product.archived)
      )
    )
    .for("share");
}
