import { Button } from "@suni/ui/components/button";
import { Skeleton } from "@suni/ui/components/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@suni/ui/components/tooltip";
import { lazy, Suspense, useState } from "react";

import {
  availablePresentationSeries,
  lastMonths,
  selectedPresentation,
} from "./price-evolution-data";
import type {
  EvolutionFilters,
  EvolutionProduct,
  EvolutionProvider,
} from "./price-evolution-data";
import {
  PriceEvolutionFilterChips,
  PriceEvolutionFilterDialog,
} from "./price-evolution-filters";
import { historyMoney, historyPercent } from "./price-history-series";
import { SupplierPriceSummaryTable } from "./supplier-price-chart-summary";
import { ChartMarker } from "./supplier-price-plot-marks";
import { chartColor, useChartData } from "./use-chart-data";

const SupplierPricePlot = lazy(() => import("./supplier-price-plot"));

interface PriceEvolutionChartProps {
  product: EvolutionProduct;
  providers: readonly EvolutionProvider[];
  activeFilters: EvolutionFilters;
  onFiltersChange: (filters: EvolutionFilters) => void;
}

function comparisonSeries(
  product: EvolutionProduct,
  providers: readonly EvolutionProvider[],
  filters: EvolutionFilters,
  selected: readonly string[]
) {
  const presentation = selectedPresentation(product, filters);

  const [reference, ...others] = availablePresentationSeries(
    product,
    providers,
    filters
  );

  const selectedIds = new Set(selected);

  const chosen = others.filter(
    ({ provider }) => !provider.unassigned && selectedIds.has(provider.id)
  );

  const series = chosen.map((item) => item.series);

  if (reference) {
    series.unshift({ ...reference.series, reference: true });
  }

  return {
    presentation,
    reference: reference?.provider,
    chosen: chosen.map(({ provider }) => provider.id),
    series,
  };
}

function BasePriceIndicators({
  current,
  change,
  referenceLabel,
  basisLabel,
}: {
  current: number | null;
  change: number | null;
  referenceLabel?: string;
  basisLabel: string;
}) {
  return (
    <dl>
      <div>
        <dt className="text-muted-foreground text-xs">
          Último precio registrado
        </dt>
        <dd className="flex flex-wrap items-baseline gap-2 tabular-nums">
          <span className="text-lg font-semibold">
            {current === null ? "—" : historyMoney.format(current)}
          </span>
          {change === null ? null : (
            <span className="text-muted-foreground text-sm">
              <span className="sr-only">Variación del periodo </span>
              {historyPercent.format(change)}
            </span>
          )}
        </dd>
        {referenceLabel ? (
          <dd className="text-muted-foreground text-xs">
            {referenceLabel} · {basisLabel}
          </dd>
        ) : null}
      </div>
    </dl>
  );
}

export function PriceEvolutionChart({
  product,
  providers,
  activeFilters,
  onFiltersChange,
}: PriceEvolutionChartProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [focused, setFocused] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [help, setHelp] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const defaultDates = lastMonths(12);
  const mode = activeFilters.mode ?? "absolute";
  const dateRange = activeFilters.dates ?? defaultDates;

  const { chosen, series, reference, presentation } = comparisonSeries(
    product,
    providers,
    activeFilters,
    selected
  );

  const comparing = chosen.length > 0;

  const data = useChartData(series, mode, dateRange);
  const baseSummary = data.summaries.find(({ series: item }) => item.reference);
  const indices = new Map(series.map(({ id }, index) => [id, index]));
  const focusId = hovered ?? focused;

  const highlight =
    comparing && focusId && indices.has(focusId) ? focusId : null;

  function applyFilters(filters: EvolutionFilters, ids: string[]) {
    setSelected(ids);
    setFocused(null);
    setHovered(null);
    setDetailOpen(false);
    onFiltersChange(filters);
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <section
        aria-label="Evolución de precio"
        className="bg-card flex min-w-0 flex-col gap-3 rounded-xl border p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Evolución de precio</h3>
          <div className="flex flex-wrap items-center gap-2">
            {comparing ? (
              <Button
                onClick={() => applyFilters(activeFilters, [])}
                size="sm"
                type="button"
                variant="ghost"
              >
                Quitar comparación
              </Button>
            ) : null}
            <PriceEvolutionFilterDialog
              activeFilters={activeFilters}
              defaultDates={defaultDates}
              onApply={applyFilters}
              product={product}
              providers={providers}
              selected={chosen}
            />
            <Tooltip
              onOpenChange={(open) => {
                if (!open) {
                  setHelp(false);
                }
              }}
              open={help}
            >
              <TooltipTrigger
                closeOnClick={false}
                render={
                  <Button
                    aria-label="Ayuda del historial de precios"
                    onClick={() => setHelp(!help)}
                    size="icon-sm"
                    variant="ghost"
                  />
                }
              >
                ?
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <ul className="flex flex-col gap-2">
                  <li>
                    <strong>Precio por unidad:</strong> usa el contenido
                    registrado de cada presentación.
                  </li>
                  <li>
                    <strong>Proveedores:</strong> selecciona uno o todos los que
                    tengan presentaciones del mismo contenido.
                  </li>
                  <li>
                    <strong>Filtros:</strong> ajusta fechas, unidad, modo,
                    referencias y archivados.
                  </li>
                  <li>
                    <strong>Ver detalle:</strong> consulta las métricas de las
                    series visibles.
                  </li>
                </ul>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
        <PriceEvolutionFilterChips
          activeFilters={activeFilters}
          onFiltersChange={onFiltersChange}
          product={product}
        />
        <BasePriceIndicators
          basisLabel={
            presentation
              ? `${presentation.label} · por ${product.unit}`
              : `por ${product.unit}`
          }
          change={baseSummary?.variation ?? null}
          current={baseSummary?.current ?? null}
          referenceLabel={reference?.label}
        />
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <SupplierPricePlot
            comparison={comparing}
            data={data}
            dateRange={dateRange}
            highlight={highlight}
            indices={indices}
            mode={mode}
            onHover={setHovered}
            showAverage={activeFilters.average ?? false}
            showBand={activeFilters.band ?? false}
          />
        </Suspense>
        {comparing ? (
          <ul
            aria-label="Series visibles"
            className="flex gap-2 overflow-auto sm:flex-wrap"
          >
            {series.map((item) => {
              const index = indices.get(item.id) ?? 0;

              return (
                <li className="shrink-0" key={item.id}>
                  <Button
                    aria-pressed={focused === item.id}
                    onBlur={() => setHovered(null)}
                    onClick={() =>
                      setFocused(focused === item.id ? null : item.id)
                    }
                    onFocus={() => setHovered(item.id)}
                    onMouseEnter={() => setHovered(item.id)}
                    onMouseLeave={() => setHovered(null)}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    <svg aria-hidden viewBox="0 0 12 12">
                      <ChartMarker
                        index={index}
                        cx={6}
                        cy={6}
                        color={chartColor(index, item.archived, item.reference)}
                      />
                    </svg>
                    {item.label}
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>
      <SupplierPriceSummaryTable
        focused={focused}
        onFocus={setFocused}
        onOpenChange={setDetailOpen}
        open={detailOpen}
        summaries={data.summaries}
      />
    </div>
  );
}
