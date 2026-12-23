import { Badge } from "@suni/ui/components/badge";

import { chartTickDate, historyPercent } from "./price-history-series";
import { chartColor, percentChange, pointAt } from "./use-chart-data";
import type { useChartData } from "./use-chart-data";

type ChartData = ReturnType<typeof useChartData>;

interface MarkerProps {
  index: number;
  cx?: number | null;
  cy?: number | null;
  color: string;
  markerOpacity?: number;
}

export function ChartMarker({
  index,
  cx,
  cy,
  color,
  markerOpacity,
}: MarkerProps) {
  if (cx === null || cy === null || cx === undefined || cy === undefined) {
    return null;
  }

  switch (index % 4) {
    case 1: {
      return (
        <rect
          fill={color}
          height={6}
          width={6}
          x={cx - 3}
          y={cy - 3}
          opacity={markerOpacity}
        />
      );
    }

    case 2: {
      return (
        <polygon
          fill={color}
          opacity={markerOpacity}
          points={`${cx},${cy - 4} ${cx + 4},${cy + 3} ${cx - 4},${cy + 3}`}
        />
      );
    }

    case 3: {
      return (
        <polygon
          fill={color}
          opacity={markerOpacity}
          points={`${cx},${cy - 4} ${cx + 4},${cy} ${cx},${cy + 4} ${cx - 4},${cy}`}
        />
      );
    }

    default: {
      return (
        <circle cx={cx} cy={cy} fill={color} r={3} opacity={markerOpacity} />
      );
    }
  }
}

interface PricePathProps {
  dashedLine: boolean;
  lineColor: string;
  lineWidth: number;
  lineOpacity: number;
  onSeriesEnter: () => void;
  onSeriesLeave: () => void;
  points?: readonly { x?: number | null; y?: number | null }[];
}

export function PricePath({
  dashedLine,
  points,
  lineColor,
  lineWidth,
  lineOpacity,
  onSeriesEnter,
  onSeriesLeave,
}: PricePathProps) {
  let solid = "";
  let dashed = "";
  let previous: { x: number; y: number } | undefined;
  let gap = false;

  for (const point of points ?? []) {
    if (
      point.x === null ||
      point.y === null ||
      point.x === undefined ||
      point.y === undefined
    ) {
      gap = true;
      continue;
    }

    if (previous && gap) {
      dashed += `M${previous.x},${previous.y} L${point.x},${point.y} `;
    }

    solid += `${previous && !gap ? "L" : "M"}${point.x},${point.y} `;
    previous = { x: point.x, y: point.y };
    gap = false;
  }

  return (
    <g
      fill="none"
      opacity={lineOpacity}
      stroke={lineColor}
      strokeWidth={lineWidth}
      className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:transition-opacity motion-safe:duration-150"
    >
      <path
        d={solid}
        onMouseEnter={onSeriesEnter}
        onMouseLeave={onSeriesLeave}
        strokeDasharray={dashedLine ? "5 4" : undefined}
      />
      <path
        d={dashed}
        onMouseEnter={onSeriesEnter}
        onMouseLeave={onSeriesLeave}
        strokeDasharray="3 4"
      />
    </g>
  );
}

export function PriceTooltip({
  active,
  comparison,
  label,
  lines,
  money,
  indices,
}: {
  active?: boolean;
  comparison: boolean;
  label?: number | string;
  lines: ChartData["lines"];
  money: Intl.NumberFormat;
  indices: ReadonlyMap<string, number>;
}) {
  const time = Number(label);

  if (!active || !Number.isFinite(time)) {
    return null;
  }

  const rows = lines
    .map(({ series }) => {
      const { point, previous } = pointAt(series.points, time);
      const price = point?.price ?? null;

      return {
        series,
        price,
        change: percentChange(previous?.price ?? null, price),
      };
    })
    .toSorted(
      (a, b) =>
        (a.price ?? Number.POSITIVE_INFINITY) -
        (b.price ?? Number.POSITIVE_INFINITY)
    );

  const [first] = rows;

  if (!comparison && first) {
    return (
      <div className="bg-popover text-popover-foreground rounded-lg border p-3 text-xs">
        <p>{chartTickDate.format(time)}</p>
        <p className="font-semibold tabular-nums">
          {first.price === null ? "Sin dato" : money.format(first.price)}
        </p>
        {first.change === null ? null : (
          <p>{historyPercent.format(first.change)} vs. registro anterior</p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-popover text-popover-foreground max-h-60 max-w-[calc(100vw-3rem)] overflow-auto rounded-lg border p-3 text-xs shadow-md">
      <p className="mb-2 font-semibold">{chartTickDate.format(time)}</p>
      <ul className="flex flex-col gap-2">
        {rows.map(({ series, price, change }, rowIndex) => {
          const index = indices.get(series.id) ?? 0;
          const rising = change !== null && change > 0;
          const arrow = rising ? "▲" : "▼";

          const labelVariation =
            change === null || change === 0
              ? "—"
              : `${arrow} ${historyPercent.format(change)}`;

          return (
            <li
              className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2"
              key={series.id}
            >
              <svg aria-hidden className="size-3" viewBox="0 0 12 12">
                <ChartMarker
                  index={index}
                  cx={6}
                  cy={6}
                  color={chartColor(index, series.archived, series.reference)}
                />
              </svg>
              <span>
                {series.label}{" "}
                {rowIndex === 0 && price !== null ? (
                  <Badge variant="secondary">Más barato</Badge>
                ) : null}
              </span>
              <span className="font-medium tabular-nums">
                {price === null ? "Sin dato" : money.format(price)}
              </span>
              <span className={rising ? "text-destructive" : "text-success"}>
                {labelVariation}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
