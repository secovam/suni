export interface PricePoint {
  time: number;
  price: number | null;
}

export interface SupplierPriceSeries {
  id: string;
  label: string;
  shortLabel: string;
  archived: boolean;
  reference?: boolean;
  points: readonly PricePoint[];
}

export interface ChartDateRange {
  from: string;
  to: string;
}

export type PriceChartMode = "absolute" | "difference";

export interface ChartPoint extends PricePoint {
  value: number | null;
}

export interface SeriesSummary {
  series: SupplierPriceSeries;
  current: number | null;
  min: number | null;
  max: number | null;
  variation: number | null;
  points: PricePoint[];
}

const chartPalette = [
  "#0072B2",
  "#D55E00",
  "#009E73",
  "#B04489",
  "#A36E00",
  "#363636",
  "#65469C",
  "#568BBA",
  "#7D4631",
  "#617500",
];

export function chartColor(
  index: number,
  archived: boolean,
  reference = false
) {
  if (archived) {
    return "var(--muted-foreground)";
  }

  return reference
    ? "var(--foreground)"
    : (chartPalette[index % chartPalette.length] ?? "#0072B2");
}

export function pointAt(points: readonly PricePoint[], time: number) {
  let lower = 0;
  let upper = points.length;

  while (lower < upper) {
    const middle = Math.floor((lower + upper) / 2);
    const point = points[middle];

    if (point && point.time <= time) {
      lower = middle + 1;
    } else {
      upper = middle;
    }
  }

  return { point: points[lower - 1], previous: points[lower - 2] };
}

export function percentChange(before: number | null, after: number | null) {
  return before === null || before === 0 || after === null
    ? null
    : (after - before) / before;
}

export function chartDateBounds(range: ChartDateRange) {
  return {
    from: range.from
      ? new Date(`${range.from}T00:00:00`).getTime()
      : Number.NEGATIVE_INFINITY,
    to: range.to
      ? new Date(`${range.to}T23:59:59.999`).getTime()
      : Number.POSITIVE_INFINITY,
  };
}

function summarize(
  series: SupplierPriceSeries,
  range: ChartDateRange
): SeriesSummary {
  const { from, to } = chartDateBounds(range);

  const points = series.points.filter(
    (point) => point.time >= from && point.time <= to
  );

  const startingPrice = pointAt(series.points, from).point;

  if (
    from <= to &&
    startingPrice &&
    startingPrice.price !== null &&
    startingPrice.time < from
  ) {
    points.unshift({ price: startingPrice.price, time: from });
  }

  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  let count = 0;
  let first: number | null = null;

  for (const { price } of points) {
    if (price === null) {
      continue;
    }

    first ??= price;
    min = Math.min(min, price);
    max = Math.max(max, price);
    count += 1;
  }

  return {
    series,
    current: series.points.at(-1)?.price ?? null,
    min: count ? min : null,
    max: count ? max : null,
    variation: percentChange(first, points.at(-1)?.price ?? null),
    points,
  };
}

function triangleSample(points: ChartPoint[], limit: number) {
  if (points.length <= limit) {
    return points;
  }

  const [first] = points;
  const last = points.at(-1);

  if (!first || !last) {
    return points;
  }

  const bucket = (points.length - 2) / (limit - 2);
  const sampled = [first];
  let anchor = first;

  for (let index = 0; index < limit - 2; index += 1) {
    const start = Math.floor(index * bucket) + 1;
    const stop = Math.floor((index + 1) * bucket) + 1;

    const nextEnd = Math.min(
      points.length,
      Math.floor((index + 2) * bucket) + 1
    );

    const next = points.slice(stop, nextEnd);
    let averageTime = 0;
    let averageValue = 0;

    for (const point of next) {
      averageTime += point.time / next.length;
      averageValue += (point.value ?? 0) / next.length;
    }

    let area = -1;
    let biggest = anchor;

    for (const candidate of points.slice(start, stop)) {
      const anchorValue = anchor.value ?? 0;

      const triangle = Math.abs(
        (anchor.time - averageTime) * ((candidate.value ?? 0) - anchorValue) -
          (anchor.time - candidate.time) * (averageValue - anchorValue)
      );

      const score =
        candidate.value === null ? Number.POSITIVE_INFINITY : triangle;

      if (score > area) {
        biggest = candidate;
        area = score;
      }
    }

    sampled.push(biggest);
    anchor = biggest;
  }

  sampled.push(last);

  return sampled;
}

export function useChartData(
  series: readonly SupplierPriceSeries[],
  mode: PriceChartMode,
  dateRange: ChartDateRange
) {
  const summaries = series
    .map((item) => summarize(item, dateRange))
    .toSorted(
      (a, b) =>
        (a.current ?? Number.POSITIVE_INFINITY) -
        (b.current ?? Number.POSITIVE_INFINITY)
    );

  const times = [
    ...new Set(
      summaries.flatMap((item) => item.points.map((point) => point.time))
    ),
  ].toSorted((a, b) => a - b);

  const market = times.map((time) => {
    let low = Number.POSITIVE_INFINITY;
    let high = Number.NEGATIVE_INFINITY;
    let total = 0;
    let count = 0;

    for (const item of summaries) {
      const price = pointAt(item.series.points, time).point?.price;

      if (price !== null && price !== undefined) {
        low = Math.min(price, low);
        high = Math.max(price, high);
        total += price;
        count += 1;
      }
    }

    return {
      time,
      low: count ? low : null,
      high: count ? high : null,
      average: count ? total / count : null,
    };
  });

  const lines = summaries.map((item) => {
    const data =
      mode === "difference"
        ? market.map(({ time, low }) => {
            const price =
              pointAt(item.series.points, time).point?.price ?? null;

            return {
              time,
              price,
              value: price === null || low === null ? null : price - low,
            };
          })
        : item.points.map((point) => ({ ...point, value: point.price }));

    return {
      ...item,
      data: triangleSample(data, 500),
    };
  });

  return {
    summaries,
    lines,
    market,
  };
}
