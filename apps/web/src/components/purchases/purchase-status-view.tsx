import type { AppRouterOutputs } from "@suni/api/routers/index";
import { PURCHASE_STATUSES } from "@suni/db/schema/purchase-enums";
import { Button } from "@suni/ui/components/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@suni/ui/components/empty";
import { Skeleton } from "@suni/ui/components/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@suni/ui/components/tabs";
import { cn } from "@suni/ui/lib/utils";
import type { UseQueryResult } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import type { ReactNode } from "react";

type Status = AppRouterOutputs["purchases"]["get"]["status"];

export type PurchaseView = Status | "all";

const VIEW_LABELS = {
  all: "Todas",
  draft: "Borradores",
  generated: "Generadas",
  sent: "Enviadas",
  confirmed: "Confirmadas",
  cancelled: "Canceladas",
} satisfies Record<PurchaseView, string>;

const VIEWS = ["all", ...PURCHASE_STATUSES] as const;

interface EmptyCopy {
  title: string;
  description: string;
  action?: ReactNode;
}

interface PurchaseStatusViewProps<T extends { id: string; status: Status }> {
  query: UseQueryResult<T[], unknown>;
  view: PurchaseView;
  onViewChange: (view: PurchaseView) => void;
  /** Shown when the query itself returns nothing. */
  empty: EmptyCopy;
  /** Between the tabs and the rows, such as the filters. */
  toolbar?: ReactNode;
  /** Column labels shown above the rows on wide screens. */
  header?: ReactNode;
  renderEntry: (entry: T) => ReactNode;
}

function LoadingRows() {
  return (
    <output aria-busy className="block divide-y">
      <span className="sr-only">Cargando órdenes de compra…</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div className="flex items-center gap-4 px-4 py-3.5" key={index}>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="hidden h-4 w-20 @4xl:block" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </output>
  );
}

function EmptyView({ title, description, action }: EmptyCopy) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ClipboardList aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}

function Rows<T extends { id: string; status: Status }>({
  query,
  view,
  empty,
  header,
  renderEntry,
}: Omit<PurchaseStatusViewProps<T>, "onViewChange" | "toolbar">) {
  if (query.isPending) {
    return <LoadingRows />;
  }

  if (query.isError) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
        <p className="text-destructive text-sm" role="alert">
          No se pudieron cargar las órdenes de compra.
        </p>
        <Button onClick={() => query.refetch()} type="button" variant="outline">
          Reintentar
        </Button>
      </div>
    );
  }

  const entries =
    view === "all"
      ? query.data
      : query.data.filter((entry) => entry.status === view);

  if (query.data.length === 0) {
    return <EmptyView {...empty} />;
  }

  if (entries.length === 0) {
    return (
      <EmptyView
        description="Cambia de pestaña o ajusta los filtros."
        title={`Nada en ${VIEW_LABELS[view]}`}
      />
    );
  }

  return (
    <div
      aria-busy={query.isPlaceholderData}
      className={cn(
        "overflow-hidden rounded-b-xl transition-opacity",
        query.isPlaceholderData && "opacity-50"
      )}
      // Stale rows stay visible while filters load; block pointer and keyboard on them.
      inert={query.isPlaceholderData}
    >
      {header}
      <ul className="divide-y">{entries.map(renderEntry)}</ul>
    </div>
  );
}

/** Status is the list's view: one tab per status, each a flat list by date. */
export function PurchaseStatusView<T extends { id: string; status: Status }>({
  onViewChange,
  toolbar,
  ...props
}: PurchaseStatusViewProps<T>) {
  const { data } = props.query;

  return (
    <Tabs
      onValueChange={(next: PurchaseView) => onViewChange(next)}
      value={props.view}
    >
      {/* The fade hints that more tabs scroll in on phones. */}
      <div className="after:from-card relative after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-10 after:bg-linear-to-l after:to-transparent md:after:hidden">
        <TabsList
          aria-label="Estado"
          className="[scrollbar-width:none] overflow-x-auto"
        >
          {VIEWS.map((view) => (
            <TabsTrigger key={view} value={view}>
              {VIEW_LABELS[view]}
              {data ? (
                <span className="text-muted-foreground text-xs tabular-nums">
                  {view === "all"
                    ? data.length
                    : data.filter((entry) => entry.status === view).length}
                </span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent className="@container mt-0" value={props.view}>
        {toolbar}
        <Rows {...props} />
      </TabsContent>
    </Tabs>
  );
}
