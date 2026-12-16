import type {
  AppRouterInputs,
  AppRouterOutputs,
} from "@suni/api/routers/index";
import { Button } from "@suni/ui/components/button";
import { cn } from "@suni/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useRef } from "react";
import type { ReactNode, RefObject } from "react";

import { useListPurchases } from "@/hooks/use-purchases";

import { PurchaseActions } from "./purchase-actions";
import {
  PURCHASE_STATUS_COLOR,
  purchaseAction,
  purchaseAmount,
  purchaseItemCount,
} from "./purchase-display";
import { ROW_GRID, ROW_LINK, RowHeader } from "./purchase-row";
import { PurchaseStatus } from "./purchase-status";
import { PurchaseStatusView } from "./purchase-status-view";
import type { PurchaseView } from "./purchase-status-view";

type Purchase = AppRouterOutputs["purchases"]["list"][number];

const COLUMNS =
  "@4xl:grid-cols-[7rem_minmax(0,1fr)_7.5rem_6.5rem_8.5rem_10.5rem]";

// The "Todas" tab mixes statuses, so it adds a status column.
const COLUMNS_WITH_STATUS =
  "@4xl:grid-cols-[7rem_minmax(0,1fr)_7.5rem_6.5rem_8.5rem_7rem_10.5rem]";

const dateFormat = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeZone: "America/Mexico_City",
});

function cancelledLabel(count: number) {
  return count === 1 ? "1 cancelada" : `${count} canceladas`;
}

function PurchaseRow({
  purchase,
  finalFocus,
  showStatus,
}: {
  purchase: Purchase;
  finalFocus: RefObject<HTMLDivElement | null>;
  showStatus: boolean;
}) {
  const date = dateFormat.format(purchase.createdAt);
  const hasAction = purchaseAction(purchase.status) !== undefined;
  const [first, ...others] = purchase.supplierNames;
  const cancelledCount = purchase.supplierCount - purchase.activeSupplierCount;

  return (
    <li className={cn(ROW_GRID, showStatus ? COLUMNS_WITH_STATUS : COLUMNS)}>
      <div className="order-1 flex items-center gap-2 @4xl:order-none">
        <Link
          className={ROW_LINK}
          params={{ purchaseId: purchase.id }}
          to="/purchases/$purchaseId"
        >
          {purchase.folio}
        </Link>
        {showStatus ? (
          <span className="@4xl:hidden">
            <PurchaseStatus status={purchase.status} />
          </span>
        ) : null}
      </div>
      <p className="order-3 col-span-2 flex min-w-0 items-baseline gap-1.5 text-sm @4xl:order-none @4xl:col-span-1">
        <span className="min-w-0 truncate">{first ?? "Sin proveedores"}</span>
        {others.length > 0 ? (
          <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
            <span aria-hidden>+{others.length}</span>
            <span className="sr-only">, {others.join(", ")}</span>
          </span>
        ) : null}
        {cancelledCount > 0 && purchase.status !== "cancelled" ? (
          <span
            className={cn(
              "shrink-0 rounded px-1.5 text-xs font-medium",
              PURCHASE_STATUS_COLOR.partial
            )}
          >
            {cancelledLabel(cancelledCount)}
          </span>
        ) : null}
      </p>
      <p className="text-muted-foreground order-4 text-xs @4xl:order-none @4xl:text-sm">
        {date}
        <span className="@4xl:hidden">
          {" "}
          · {purchaseItemCount(purchase.itemCount)}
        </span>
      </p>
      <p className="text-muted-foreground hidden text-sm tabular-nums @4xl:block">
        {purchaseItemCount(purchase.itemCount)}
      </p>
      <p className="order-2 text-right text-sm font-semibold tabular-nums @4xl:order-none">
        {purchase.status === "cancelled" || purchase.itemCount === 0 ? (
          <>
            <span aria-hidden className="text-muted-foreground font-normal">
              —
            </span>
            <span className="sr-only">Sin total</span>
          </>
        ) : (
          purchaseAmount(purchase.activeTotal)
        )}
      </p>
      {showStatus ? (
        <div className="hidden @4xl:block">
          <PurchaseStatus status={purchase.status} />
        </div>
      ) : null}
      {hasAction ? (
        <div className="relative z-10 order-5 justify-self-end">
          <PurchaseActions finalFocus={finalFocus} purchase={purchase} quiet />
        </div>
      ) : (
        <span aria-hidden className="order-5" />
      )}
    </li>
  );
}

export function PurchaseList({
  filters,
  view,
  onViewChange,
  toolbar,
}: {
  filters: AppRouterInputs["purchases"]["list"];
  view: PurchaseView;
  onViewChange: (view: PurchaseView) => void;
  toolbar: ReactNode;
}) {
  const query = useListPurchases(filters);
  const finalFocus = useRef<HTMLDivElement>(null);

  const filtered = Object.entries(filters).some(
    ([key, value]) => key !== "sortOrder" && Boolean(value)
  );

  const showStatus = view === "all";

  return (
    <div className="focus:outline-none" ref={finalFocus} tabIndex={-1}>
      <PurchaseStatusView
        empty={
          filtered
            ? {
                title: "Ninguna compra coincide",
                description:
                  "Prueba con otro folio, proveedor, ingrediente o rango de fechas.",
                action: (
                  <Button
                    nativeButton={false}
                    render={
                      <Link
                        replace
                        search={{ status: showStatus ? undefined : view }}
                        to="/purchases"
                      />
                    }
                    variant="outline"
                  >
                    <X aria-hidden />
                    Limpiar filtros
                  </Button>
                ),
              }
            : {
                title: "Aún no hay compras",
                description:
                  "Las compras que registres aparecerán aquí con su estado.",
              }
        }
        header={
          <RowHeader
            className={showStatus ? COLUMNS_WITH_STATUS : COLUMNS}
            columns={[
              { label: "Folio" },
              { label: "Proveedores" },
              { label: "Fecha" },
              { label: "Partidas" },
              { label: "Total vigente", end: true },
              ...(showStatus ? [{ label: "Estado" }] : []),
              { label: "" },
            ]}
          />
        }
        onViewChange={onViewChange}
        query={query}
        renderEntry={(purchase) => (
          <PurchaseRow
            finalFocus={finalFocus}
            key={purchase.id}
            purchase={purchase}
            showStatus={showStatus}
          />
        )}
        toolbar={toolbar}
        view={view}
      />
    </div>
  );
}
