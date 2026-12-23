import type {
  ChartDateRange,
  PriceChartMode,
  SupplierPriceSeries,
} from "./use-chart-data";

export interface EvolutionPresentation {
  id: string;
  label: string;
  quantity: number;
  archived?: boolean;
}

export interface EvolutionProduct {
  id: string;
  label: string;
  unit: string;
  presentations: EvolutionPresentation[];
}

export interface EvolutionProvider {
  id: string;
  label: string;
  archived: boolean;
  unassigned?: boolean;
  presentations: Record<string, SupplierPriceSeries>;
}

export const DATE_PRESETS = [3, 6, 12] as const;

export interface EvolutionFilters {
  dates?: ChartDateRange;
  datePreset?: (typeof DATE_PRESETS)[number] | null;
  presentationId?: string;
  mode?: PriceChartMode;
  average?: boolean;
  band?: boolean;
  archived?: boolean;
}

const dateValue = new Intl.DateTimeFormat("sv-SE");

export function lastMonths(months: number): ChartDateRange {
  const end = new Date();
  const start = new Date(end.getFullYear(), end.getMonth() - months, 1);
  const monthEnd = new Date(start.getFullYear(), start.getMonth() + 1, 0);
  start.setDate(Math.min(end.getDate(), monthEnd.getDate()));

  return { from: dateValue.format(start), to: dateValue.format(end) };
}

export function presentationSizes(product: EvolutionProduct, archived = false) {
  const sizes = new Map<number, EvolutionPresentation>();

  for (const presentation of product.presentations) {
    if (
      (!presentation.archived || archived) &&
      !sizes.has(presentation.quantity)
    ) {
      sizes.set(presentation.quantity, presentation);
    }
  }

  return [...sizes.values()].toSorted((a, b) => a.quantity - b.quantity);
}

export function selectedPresentation(
  product: EvolutionProduct,
  filters: EvolutionFilters
) {
  const sizes = presentationSizes(product, filters.archived);

  return sizes.find(({ id }) => id === filters.presentationId) ?? sizes[0];
}

function latestPrice(series: SupplierPriceSeries) {
  return series.points.at(-1)?.price ?? Number.POSITIVE_INFINITY;
}

export function availablePresentationSeries(
  product: EvolutionProduct,
  providers: readonly EvolutionProvider[],
  filters: EvolutionFilters
) {
  const presentation = selectedPresentation(product, filters);

  if (!presentation) {
    return [];
  }

  const matching = product.presentations.filter(
    ({ quantity, archived }) =>
      quantity === presentation.quantity && (!archived || filters.archived)
  );

  const results: {
    provider: EvolutionProvider;
    series: SupplierPriceSeries;
  }[] = [];

  for (const provider of providers) {
    if (provider.archived && !filters.archived) {
      continue;
    }

    const lines = matching.flatMap(({ id }) => {
      const line = provider.presentations[id];

      if (!line || (line.archived && !filters.archived)) {
        return [];
      }

      return line.points.some(({ price }) => price !== null) ? [line] : [];
    });

    const [series] = lines.toSorted(
      (a, b) =>
        Number(a.archived) - Number(b.archived) ||
        latestPrice(a) - latestPrice(b)
    );

    if (series) {
      results.push({ provider, series });
    }
  }

  return results.toSorted(
    (a, b) =>
      Number(a.series.archived) - Number(b.series.archived) ||
      Number(Boolean(a.provider.unassigned)) -
        Number(Boolean(b.provider.unassigned)) ||
      latestPrice(a.series) - latestPrice(b.series)
  );
}

export function comparisonProviders(
  product: EvolutionProduct,
  providers: readonly EvolutionProvider[],
  filters: EvolutionFilters
) {
  const [, ...others] = availablePresentationSeries(
    product,
    providers,
    filters
  );

  return others.flatMap(({ provider }) =>
    provider.unassigned ? [] : [provider]
  );
}
