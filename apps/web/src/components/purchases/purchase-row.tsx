import { cn } from "@suni/ui/lib/utils";

/** Two columns on phones; callers add their own `md:grid-cols-[...]`. */
export const ROW_GRID =
  "hover:bg-muted/40 relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-4 py-3 transition-colors md:min-h-13 md:gap-y-0 md:py-2";

// The link's ::after covers the whole row, so the row is one click target and
// controls inside it opt out with `relative z-10`.
export const ROW_LINK =
  "text-primary focus-visible:after:ring-ring text-sm font-semibold whitespace-nowrap after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset";

export interface RowColumn {
  label: string;
  end?: boolean;
}

export function RowHeader({
  columns,
  className,
}: {
  columns: RowColumn[];
  className: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "text-muted-foreground hidden gap-x-4 border-b px-4 py-2 text-xs font-medium md:grid",
        className
      )}
    >
      {columns.map(({ label, end }, index) => (
        <span className={cn(end && "text-right")} key={label || index}>
          {label}
        </span>
      ))}
    </div>
  );
}
