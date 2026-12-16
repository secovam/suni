import type { AppRouterOutputs } from "@suni/api/routers/index";
import { Button } from "@suni/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@suni/ui/components/collapsible";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";
import { cn } from "@suni/ui/lib/utils";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import {
  formatIngredientPrice,
  formatIngredientQuantity,
} from "@/components/ingredients/format-ingredient-price";

import {
  formatDateTime,
  lineAmount,
  purchaseAmount,
  purchaseItemCount,
} from "./purchase-display";
import { PurchaseStatus } from "./purchase-status";

type Purchase = AppRouterOutputs["purchases"]["get"];

type Order = Pick<
  Purchase["orders"][number],
  "folio" | "supplierName" | "supplierRfc" | "items" | "total" | "status"
>;

type Item = Order["items"][number];

function ItemName({ item }: { item: Item }) {
  return (
    <>
      <span className="font-medium wrap-break-word">{item.ingredientName}</span>
      {item.presentationLabel ? (
        <span className="text-muted-foreground block text-xs">
          {item.presentationLabel}
        </span>
      ) : null}
    </>
  );
}

function quantity(item: Item) {
  return formatIngredientQuantity(item.quantity, item.unit);
}

function price(item: Item) {
  return formatIngredientPrice({ price: item.unitPrice, unit: item.unit });
}

/** A table on wide screens and a stacked list on phones, both with a total. */
export function OrderLines({
  items,
  total,
  totalLabel,
}: {
  items: Item[];
  total: string | null;
  totalLabel: string;
}) {
  return (
    // The card's width, not the viewport's, decides whether the fixed columns fit.
    <div className="@container">
      {/* The inset lines the first column up with the card header's text. */}
      <div className="hidden px-2 @2xl:block">
        <Table aria-label="Partidas de la orden" className="table-fixed">
          {/* Fixed widths line the columns up across every order on the page. */}
          <colgroup>
            <col />
            <col className="w-32" />
            <col className="w-44" />
            <col className="w-36" />
          </colgroup>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Ingrediente</TableHead>
              <TableHead className="text-right" scope="col">
                Cantidad
              </TableHead>
              <TableHead className="text-right" scope="col">
                Precio unitario
              </TableHead>
              <TableHead className="text-right" scope="col">
                Importe
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="whitespace-normal">
                  <ItemName item={item} />
                </TableCell>
                <TableCell className="text-right">
                  <span className="tabular-nums">{quantity(item)}</span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="tabular-nums">{price(item)}</span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="font-medium tabular-nums">
                    {lineAmount(item)}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={3}>{totalLabel}</TableCell>
              <TableCell className="text-right">
                <span className="font-semibold tabular-nums">
                  {purchaseAmount(total)}
                </span>
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
      <ul aria-label="Partidas de la orden" className="divide-y @2xl:hidden">
        {items.map((item) => (
          <li
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 px-4 py-3 text-sm"
            key={item.id}
          >
            <div className="min-w-0">
              <ItemName item={item} />
            </div>
            <span className="text-right font-medium tabular-nums">
              {lineAmount(item)}
            </span>
            <span className="text-muted-foreground col-span-2 text-xs tabular-nums">
              {quantity(item)} × {price(item)}
            </span>
          </li>
        ))}
      </ul>
      <p className="bg-muted/50 flex justify-between border-t px-4 py-3 text-sm font-medium @2xl:hidden">
        {totalLabel}
        <span className="font-semibold tabular-nums">
          {purchaseAmount(total)}
        </span>
      </p>
    </div>
  );
}

export function OrderCard({
  order,
  action,
  showStatus = true,
}: {
  order: Order;
  action?: ReactNode;
  /** Off when the order's status only repeats the purchase's. */
  showStatus?: boolean;
}) {
  const cancelled = order.status === "cancelled";

  const lines = (
    <div className={cn("border-t", cancelled && "text-muted-foreground")}>
      <OrderLines
        items={order.items}
        total={order.total}
        totalLabel={cancelled ? "Excluido del total" : "Subtotal"}
      />
    </div>
  );

  return (
    <section
      aria-label={`Orden ${order.folio} de ${order.supplierName}`}
      className={cn(
        "bg-card min-w-0 overflow-hidden rounded-xl border",
        cancelled && "bg-muted/30 border-dashed"
      )}
    >
      <header className="flex items-start justify-between gap-3 px-4 py-3">
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold wrap-break-word">
              {order.supplierName}
            </h2>
            {showStatus || cancelled ? (
              <PurchaseStatus status={order.status} />
            ) : null}
          </div>
          <p className="text-muted-foreground flex flex-wrap gap-x-1 text-xs [&>span]:whitespace-nowrap">
            <span>{order.folio} ·</span>
            <span>RFC {order.supplierRfc} ·</span>
            <span>{purchaseItemCount(order.items.length)}</span>
            {cancelled ? (
              <span>· {purchaseAmount(order.total)} excluidos</span>
            ) : null}
          </p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      {cancelled ? (
        <Collapsible>
          <div className="border-t px-2 py-1">
            <CollapsibleTrigger
              render={<Button className="group" size="sm" variant="ghost" />}
            >
              <ChevronRight
                aria-hidden
                className="transition-transform group-data-panel-open:rotate-90"
              />
              Partidas canceladas
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent>{lines}</CollapsibleContent>
        </Collapsible>
      ) : (
        lines
      )}
    </section>
  );
}

/** Label and value pairs for the side cards. */
export function DetailList({
  entries,
}: {
  entries: [label: string, value: ReactNode][];
}) {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
      {entries.map(([label, value]) => (
        <div className="contents" key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right wrap-break-word">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SideCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="bg-card space-y-3 rounded-xl border p-4"
    >
      <h2 className="text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function TotalFigure({
  label,
  amount,
}: {
  label: string;
  amount: string | null;
}) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="text-2xl font-semibold tracking-tight tabular-nums">
        {purchaseAmount(amount)}
      </p>
    </div>
  );
}

export function PurchaseSummary({ purchase }: { purchase: Purchase }) {
  const dates: [string, ReactNode][] = [
    ["Creada", formatDateTime(purchase.createdAt)],
    ["Actualizada", formatDateTime(purchase.updatedAt)],
  ];

  if (purchase.cancelledAt) {
    dates.push(["Cancelada", formatDateTime(purchase.cancelledAt)]);
  }

  let itemCount = 0;

  for (const order of purchase.orders) {
    if (order.status !== "cancelled") {
      itemCount += order.items.length;
    }
  }

  return (
    <>
      <SideCard title="Resumen">
        <TotalFigure amount={purchase.activeTotal} label="Total vigente" />
        <DetailList
          entries={[
            [
              "Proveedores vigentes",
              `${purchase.activeSupplierCount} de ${purchase.supplierCount}`,
            ],
            ["Partidas vigentes", String(itemCount)],
          ]}
        />
      </SideCard>
      <SideCard title="Detalles">
        <DetailList entries={dates} />
        <div className="space-y-1 border-t pt-3">
          <h3 className="text-muted-foreground text-sm">Notas</h3>
          <p className="text-sm whitespace-pre-wrap">
            {purchase.notes || "Sin notas."}
          </p>
        </div>
      </SideCard>
    </>
  );
}
