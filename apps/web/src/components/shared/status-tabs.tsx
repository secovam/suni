import { CUSTOMER_STATUSES } from "@suni/db/schema/customer-enums";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@suni/ui/components/tabs";
import { cn } from "@suni/ui/lib/utils";
import type { ReactNode } from "react";

import type { StatusFilter } from "./filters";
import { SegmentedControl } from "./segmented-control";

const LABELS = {
  masculine: { active: "Activos", archived: "Archivados", all: "Todos" },
  feminine: { active: "Activas", archived: "Archivadas", all: "Todas" },
} as const;

interface StatusControlProps {
  value: StatusFilter;
  onValueChange: (status: StatusFilter) => void;
  /** Omitted while loading, so no option shows a false zero. */
  counts?: Record<StatusFilter, number>;
  gender?: keyof typeof LABELS;
}

interface CountedTabsProps<S extends string> {
  value: S;
  onValueChange: (value: S) => void;
  options: readonly { value: S; label: string }[];
  /** Omitted while loading, so no tab shows a false zero. */
  counts?: Record<S, number>;
  /**
   * Tabs sit at the top of a card: they scroll with a faded edge on phones and
   * the panel starts flush, as a container for its rows' layout.
   */
  inCard?: boolean;
  children: ReactNode;
}

/** The view of a list as tabs with counts; StatusTabs is its archive-status case. */
export function CountedTabs<S extends string>({
  value,
  onValueChange,
  options,
  counts,
  inCard = false,
  children,
}: CountedTabsProps<S>) {
  return (
    <Tabs onValueChange={(next: S) => onValueChange(next)} value={value}>
      <div
        className={cn(
          inCard &&
            "after:from-card relative after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-10 after:bg-linear-to-l after:to-transparent md:after:hidden"
        )}
      >
        <TabsList
          aria-label="Estado"
          className={cn(inCard && "[scrollbar-width:none] overflow-x-auto")}
        >
          {options.map((option) => (
            <TabsTrigger key={option.value} value={option.value}>
              {option.label}
              {counts ? (
                <span className="text-muted-foreground text-xs tabular-nums">
                  {counts[option.value]}
                </span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent
        className={cn(inCard ? "@container mt-0" : "mt-4")}
        value={value}
      >
        {inCard ? (
          children
        ) : (
          <div className="flex flex-col gap-4">{children}</div>
        )}
      </TabsContent>
    </Tabs>
  );
}

/** The status is the list's view, so it is a tab with its count, not one more filter. */
export function StatusTabs({
  value,
  onValueChange,
  counts,
  gender = "masculine",
  children,
}: StatusControlProps & { children: ReactNode }) {
  return (
    <CountedTabs
      counts={counts}
      onValueChange={onValueChange}
      options={CUSTOMER_STATUSES.map((status) => ({
        value: status,
        label: LABELS[gender][status],
      }))}
      value={value}
    >
      {children}
    </CountedTabs>
  );
}

/** The status inside a page that already has tabs, so it does not read as a second row of sections. */
export function StatusSegmented({
  value,
  onValueChange,
  counts,
  gender = "masculine",
}: StatusControlProps) {
  return (
    <SegmentedControl
      legend="Estado"
      onValueChange={onValueChange}
      options={CUSTOMER_STATUSES.map((status) => ({
        value: status,
        label: LABELS[gender][status],
        count: counts?.[status],
      }))}
      value={value}
    />
  );
}
