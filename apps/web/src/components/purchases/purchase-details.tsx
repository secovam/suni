import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";
import { Truck } from "lucide-react";
import type { ReactNode } from "react";

import {
  formatIngredientPrice,
  formatIngredientQuantity,
} from "@/components/ingredients/format-ingredient-price";

import { purchaseAmount, purchaseItemCount } from "./purchase-display";
import { PurchaseStatus } from "./purchase-status";

type Purchase = AppRouterOutputs["purchases"]["get"];

type Order = Pick<
  Purchase["orders"][number],
  "folio" | "supplierName" | "supplierRfc" | "items" | "total" | "status"
>;

function OrderLines({ items }: Pick<Order, "items">) {
  return (
    <Table aria-label="Partidas de la orden" className="min-w-[24rem]">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Ingrediente</TableHead>
          <TableHead scope="col">Cantidad</TableHead>
          <TableHead className="text-right" scope="col">
            Precio unitario
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <span className="font-medium">{item.ingredientName}</span>
              {item.presentationLabel ? (
                <span className="text-muted-foreground block text-xs">
                  {item.presentationLabel}
                </span>
              ) : null}
            </TableCell>
            <TableCell>
              <span className="whitespace-nowrap tabular-nums">
                {formatIngredientQuantity(item.quantity, item.unit)}
              </span>
            </TableCell>
            <TableCell className="text-right">
              <span className="tabular-nums">
                {formatIngredientPrice({
                  price: item.unitPrice,
                  unit: item.unit,
                })}
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function OrderCard({
  order,
  children,
}: {
  order: Order;
  children?: ReactNode;
}) {
  return (
    <section className="bg-card min-w-0 overflow-hidden rounded-xl border">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b p-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="bg-muted text-muted-foreground grid size-9 shrink-0 place-items-center rounded-lg">
            <Truck aria-hidden className="size-4" />
          </span>
          <div className="min-w-0 space-y-1">
            <h2 className="text-sm font-semibold wrap-break-word">
              {order.supplierName}
            </h2>
            <p className="text-muted-foreground text-xs">
              Folio {order.folio} · RFC {order.supplierRfc}
            </p>
            <p className="text-muted-foreground text-xs">
              {purchaseItemCount(order.items.length)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <strong className="text-sm tabular-nums">
            {purchaseAmount(order.total)}
          </strong>
          <PurchaseStatus status={order.status} />
        </div>
      </div>
      <OrderLines items={order.items} />
      {children}
    </section>
  );
}

export function PurchaseSummary({ purchase }: { purchase: Purchase }) {
  return (
    <>
      {purchase.supplierCount > 1 ? (
        <div className="bg-muted/50 flex flex-wrap gap-x-5 gap-y-2 rounded-xl border px-4 py-3 text-sm">
          <p>
            Proveedores vigentes{" "}
            <strong>
              {purchase.activeSupplierCount} de {purchase.supplierCount}
            </strong>
          </p>
          <p>
            Total vigente{" "}
            <strong>{purchaseAmount(purchase.activeTotal)}</strong>
          </p>
        </div>
      ) : null}
      {purchase.notes ? (
        <p className="text-muted-foreground text-sm whitespace-pre-wrap">
          {purchase.notes}
        </p>
      ) : null}
    </>
  );
}
