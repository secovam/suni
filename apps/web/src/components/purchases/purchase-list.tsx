import type {
  AppRouterInputs,
  AppRouterOutputs,
} from "@suni/api/routers/index";
import { cn } from "@suni/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Layers, Truck } from "lucide-react";
import { useRef } from "react";
import type { RefObject } from "react";

import { useListPurchases } from "@/hooks/use-purchases";

import { PurchaseActions } from "./purchase-actions";
import {
  purchaseAction,
  purchaseAmount,
  purchaseItemCount,
} from "./purchase-display";
import { PurchaseStatus } from "./purchase-status";
import { PurchaseStatusGroups } from "./purchase-status-groups";

type Purchase = AppRouterOutputs["purchases"]["list"][number];

const dateFormat = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeZone: "America/Mexico_City",
});

function PurchaseRow({
  purchase,
  finalFocus,
}: {
  purchase: Purchase;
  finalFocus: RefObject<HTMLDivElement | null>;
}) {
  const multiple = purchase.supplierCount > 1;
  const Icon = multiple ? Layers : Truck;

  const title = multiple
    ? `Compra con ${purchase.supplierCount} proveedores`
    : (purchase.supplierNames[0] ?? "Compra general");

  return (
    <li
      className={cn(
        "bg-card hover:border-primary/30 rounded-lg border transition-colors",
        multiple && "border-s-primary/60 border-s-4"
      )}
    >
      <Link
        className="flex flex-wrap items-start justify-between gap-3 p-3"
        params={{ purchaseId: purchase.id }}
        to="/purchases/$purchaseId"
      >
        <div className="flex min-w-0 gap-3">
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-lg",
              multiple
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
            )}
          >
            <Icon aria-hidden className="size-4" />
          </span>
          <div className="min-w-0 space-y-1">
            <p className="text-primary text-sm font-semibold wrap-break-word">
              {title}
            </p>
            {multiple ? (
              <p className="text-muted-foreground line-clamp-2 text-sm">
                {purchase.supplierNames.join(" · ")}
              </p>
            ) : null}
            <p className="text-muted-foreground text-xs">
              Folio {purchase.folio}
            </p>
            <p className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-xs">
              <CalendarDays aria-hidden className="size-3.5" />
              {dateFormat.format(purchase.createdAt)} ·{" "}
              {purchaseItemCount(purchase.itemCount)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold tabular-nums">
            {purchaseAmount(purchase.activeTotal)}
          </span>
          <PurchaseStatus
            partiallyCancelled={purchase.partiallyCancelled}
            status={purchase.status}
          />
        </div>
      </Link>
      {purchaseAction(purchase.status) ? (
        <div className="border-t px-3 py-2">
          <PurchaseActions finalFocus={finalFocus} purchase={purchase} />
        </div>
      ) : null}
    </li>
  );
}

export function PurchaseList({
  filters,
}: {
  filters: AppRouterInputs["purchases"]["list"];
}) {
  const query = useListPurchases(filters);
  const finalFocus = useRef<HTMLDivElement>(null);

  return (
    <div className="focus:outline-none" ref={finalFocus} tabIndex={-1}>
      <PurchaseStatusGroups
        emptyText="No hay órdenes de compra para mostrar."
        query={query}
        renderEntry={(purchase) => (
          <PurchaseRow
            finalFocus={finalFocus}
            key={purchase.id}
            purchase={purchase}
          />
        )}
      />
    </div>
  );
}
