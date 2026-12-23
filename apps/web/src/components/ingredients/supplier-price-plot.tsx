import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@suni/ui/components/empty";
// oxlint-disable-next-line react-doctor/prefer-dynamic-import -- The comparison chart lazy-loads this entire plot and its charting dependency.
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { chartTickDate, priceChartAxis } from "./price-history-series";
import {
  ChartMarker,
  PricePath,
  PriceTooltip,
} from "./supplier-price-plot-marks";
import { chartColor, chartDateBounds } from "./use-chart-data";
import type {
  ChartDateRange,
  PriceChartMode,
  SupplierPriceSeries,
  useChartData,
} from "./use-chart-data";

type ChartData = ReturnType<typeof useChartData>;

function linePresentation(
  item: SupplierPriceSeries,
  index: number,
  comparison: boolean,
  highlight: string | null
) {
  const reference = comparison && item.reference;
  const color = chartColor(index, item.archived, reference);
  const baseOpacity = item.archived ? 0.4 : 1;

  return {
    color,
    opacity: highlight && highlight !== item.id ? 0.2 : baseOpacity,
    width: highlight === item.id ? 3 : 2,
    dashed: item.archived || Boolean(reference),
  };
}

function endpointLabels(
  lines: ChartData["lines"],
  lower: number,
  upper: number
) {
  const endpoints = lines
    .flatMap(({ series, data }) => {
      const point = data.at(-1);

      return point && point.value !== null
        ? [{ series, time: point.time, value: point.value }]
        : [];
    })
    .toSorted((a, b) => b.value - a.value);

  const spacing =
    (upper - lower) * Math.min(0.055, 0.95 / Math.max(1, endpoints.length));

  let next = upper;

  const positions = endpoints.map((endpoint) => {
    const y = Math.min(endpoint.value, next);
    next = y - spacing;

    return { ...endpoint, y };
  });

  const shift = Math.max(0, lower - (next + spacing));

  return positions.map((label) => ({ ...label, y: label.y + shift }));
}

function marketAverage(market: ChartData["market"]) {
  let sum = 0;
  let count = 0;

  for (const { average } of market) {
    if (average !== null) {
      sum += average;
      count += 1;
    }
  }

  return count ? sum / count : null;
}

interface Props {
  comparison: boolean;
  data: ChartData;
  dateRange: ChartDateRange;
  highlight: string | null;
  indices: ReadonlyMap<string, number>;
  mode: PriceChartMode;
  onHover: (id: string | null) => void;
  showAverage: boolean;
  showBand: boolean;
}

export default function SupplierPricePlot({
  comparison,
  data,
  dateRange,
  highlight,
  indices,
  mode,
  onHover,
  showAverage,
  showBand,
}: Props) {
  const band = mode === "absolute" && showBand;

  const average =
    mode === "absolute" && showAverage ? marketAverage(data.market) : null;

  const { ticks, lower, upper, money } = priceChartAxis([
    ...data.lines.flatMap(({ data: points }) =>
      points.map(({ value }) => value)
    ),
    ...(band ? data.market.flatMap(({ low, high }) => [low, high]) : []),
  ]);

  const { from, to } = chartDateBounds(dateRange);
  const endpoints = comparison ? endpointLabels(data.lines, lower, upper) : [];

  if (ticks.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No hay precios en este rango</EmptyTitle>
          <EmptyDescription>
            Elige otro rango de fechas o contenido en Filtros.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="h-80 min-w-0 text-xs max-sm:[&_.recharts-tooltip-wrapper]:!top-0 max-sm:[&_.recharts-tooltip-wrapper]:!left-0 max-sm:[&_.recharts-tooltip-wrapper]:!transform-none">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data.market}
          margin={{
            top: 12,
            right: comparison ? 100 : 14,
            bottom: 4,
            left: 0,
          }}
        >
          <CartesianGrid
            stroke="var(--muted-foreground)"
            strokeOpacity={0.2}
            vertical={false}
          />
          <XAxis
            dataKey="time"
            domain={[
              Number.isFinite(from) ? from : "dataMin",
              Number.isFinite(to) ? to : "dataMax",
            ]}
            minTickGap={24}
            tickFormatter={(time: number) => chartTickDate.format(time)}
            type="number"
            scale="time"
            tickCount={6}
          />
          <YAxis
            allowDataOverflow
            domain={[lower, upper]}
            ticks={ticks}
            width={Math.max(76, money.format(upper).length * 7 + 10)}
            tickFormatter={(value: number) => money.format(value)}
          />
          <Tooltip
            cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 1 }}
            filterNull={false}
            content={
              <PriceTooltip
                comparison={comparison}
                lines={data.lines}
                money={money}
                indices={indices}
              />
            }
          />
          {band ? (
            <Area
              dataKey={({ low, high }: ChartData["market"][number]) =>
                low !== null && high !== null ? [low, high] : null
              }
              fill="var(--muted-foreground)"
              fillOpacity={0.12}
              isAnimationActive={false}
              stroke="none"
            />
          ) : null}
          {average === null ? null : (
            <ReferenceLine
              y={average}
              label={{
                value: "Promedio",
                fill: "var(--muted-foreground)",
                fontSize: 11,
                position: "insideTopLeft",
              }}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
            />
          )}
          {data.lines.map(({ series: item, data: points }) => {
            const index = indices.get(item.id) ?? 0;

            const { color, opacity, width, dashed } = linePresentation(
              item,
              index,
              comparison,
              highlight
            );

            const dot = (
              <ChartMarker
                index={index}
                color={color}
                markerOpacity={opacity}
              />
            );

            return (
              <Line
                activeDot={dot}
                data={points}
                dataKey="value"
                dot={points.length < 15 ? dot : false}
                isAnimationActive={false}
                key={item.id}
                legendType="none"
                name={item.label}
                // oxlint-disable-next-line anti-slop/no-shape-in-symbol-names -- Recharts exposes its custom line renderer through this prop.
                shape={
                  <PricePath
                    dashedLine={dashed}
                    lineColor={color}
                    lineOpacity={opacity}
                    lineWidth={width}
                    onSeriesEnter={() => onHover(item.id)}
                    onSeriesLeave={() => onHover(null)}
                  />
                }
                stroke={color}
                strokeWidth={width}
                type="linear"
              />
            );
          })}
          {endpoints.map(({ series: item, time, y }) => (
            <ReferenceDot
              key={item.id}
              x={time}
              y={y}
              r={0}
              label={{
                value:
                  item.shortLabel.length > 14
                    ? `${item.shortLabel.slice(0, 13)}…`
                    : item.shortLabel,
                position: "right",
                fill: chartColor(
                  indices.get(item.id) ?? 0,
                  item.archived,
                  item.reference
                ),
                fontSize: 11,
                onMouseEnter: () => onHover(item.id),
                onMouseLeave: () => onHover(null),
              }}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
