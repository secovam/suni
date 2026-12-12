import type { AppRouterOutputs } from "@suni/api/routers/index";
import { PURCHASE_STATUSES } from "@suni/db/schema/purchase-enums";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@suni/ui/components/collapsible";
import { cn } from "@suni/ui/lib/utils";
import type { UseQueryResult } from "@tanstack/react-query";
import {
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  ClipboardPenLine,
  ClipboardSignature,
  ClipboardX,
  Send,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { PURCHASE_STATUS_COLOR } from "./purchase-display";

type Status = AppRouterOutputs["purchases"]["get"]["status"];

const STATUS_GROUPS = {
  draft: { label: "Borradores", icon: ClipboardPenLine },
  generated: { label: "Generadas", icon: ClipboardSignature },
  sent: { label: "Enviadas", icon: Send },
  confirmed: { label: "Confirmadas", icon: ClipboardCheck },
  cancelled: { label: "Canceladas", icon: ClipboardX },
} satisfies Record<Status, { label: string; icon: LucideIcon }>;

interface PurchaseStatusGroupsProps<T extends { id: string; status: Status }> {
  query: UseQueryResult<T[], unknown>;
  emptyText: string;
  renderEntry: (entry: T) => ReactNode;
}

export function PurchaseStatusGroups<T extends { id: string; status: Status }>({
  query,
  emptyText,
  renderEntry,
}: PurchaseStatusGroupsProps<T>) {
  if (query.isPending) {
    return (
      <output className="text-muted-foreground text-sm">
        Cargando órdenes de compra…
      </output>
    );
  }

  if (query.isError) {
    return (
      <div className="flex items-center gap-3">
        <p className="text-destructive text-sm" role="alert">
          No se pudieron cargar las órdenes.
        </p>
        <Button onClick={() => query.refetch()} type="button" variant="outline">
          Reintentar
        </Button>
      </div>
    );
  }

  if (query.data.length === 0) {
    return (
      <div className="text-muted-foreground bg-muted/20 flex flex-col items-center gap-2 rounded-xl border border-dashed p-10 text-center">
        <ClipboardList aria-hidden className="size-8 opacity-60" />
        <p className="text-sm">{emptyText}</p>
      </div>
    );
  }

  return (
    <div
      aria-busy={query.isPlaceholderData}
      className={cn(
        "space-y-3 transition-opacity",
        query.isPlaceholderData && "opacity-50"
      )}
      // Stale rows stay visible while filters load; block pointer and keyboard on them.
      inert={query.isPlaceholderData}
    >
      {PURCHASE_STATUSES.map((status) => {
        const entries = query.data.filter((entry) => entry.status === status);
        const { label, icon: Icon } = STATUS_GROUPS[status];

        return entries.length > 0 ? (
          <div
            className="bg-card overflow-hidden rounded-xl border"
            key={status}
          >
            <Collapsible defaultOpen={status !== "cancelled"}>
              <CollapsibleTrigger className="group w-full">
                <span className="hover:bg-muted/60 group-data-panel-open:bg-muted/50 flex items-center justify-between gap-3 px-4 py-3 text-left">
                  <span className="flex items-center gap-3">
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-lg",
                        PURCHASE_STATUS_COLOR[status]
                      )}
                    >
                      <Icon aria-hidden className="size-4" />
                    </span>
                    <span className="text-sm font-semibold">{label}</span>
                    <Badge variant="secondary">{entries.length}</Badge>
                  </span>
                  <ChevronDown
                    aria-hidden
                    className="text-muted-foreground size-4 transition-transform group-data-panel-open:rotate-180"
                  />
                </span>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <ul className="bg-muted/20 grid gap-2 border-t p-3">
                  {entries.map(renderEntry)}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          </div>
        ) : null;
      })}
    </div>
  );
}
