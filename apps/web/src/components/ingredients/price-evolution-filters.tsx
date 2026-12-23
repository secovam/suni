import { Button } from "@suni/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@suni/ui/components/dialog";
import { Input } from "@suni/ui/components/input";
import { Label } from "@suni/ui/components/label";
import { ReactSelect } from "@suni/ui/components/react-select";
import { SlidersHorizontal, X } from "lucide-react";
import { useId, useState } from "react";

import {
  comparisonProviders,
  DATE_PRESETS,
  lastMonths,
  presentationSizes,
  selectedPresentation,
} from "./price-evolution-data";
import type {
  EvolutionFilters,
  EvolutionProduct,
  EvolutionProvider,
} from "./price-evolution-data";
import { chartTickDate } from "./price-history-series";
import { ProviderComparison } from "./provider-comparison";
import type { ChartDateRange } from "./use-chart-data";

interface FilterProps {
  product: EvolutionProduct;
  providers: readonly EvolutionProvider[];
  activeFilters: EvolutionFilters;
  selected: readonly string[];
  defaultDates: ChartDateRange;
  onApply: (filters: EvolutionFilters, ids: string[]) => void;
}

function DateFields({
  dates,
  invalid,
  preset,
  onChange,
}: {
  dates: ChartDateRange;
  invalid: boolean;
  preset: EvolutionFilters["datePreset"];
  onChange: (
    dates: ChartDateRange,
    preset: EvolutionFilters["datePreset"]
  ) => void;
}) {
  const fromId = useId();
  const toId = useId();
  const errorId = useId();

  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-medium">Rango de fechas</legend>
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid gap-2">
          <Label htmlFor={fromId}>Desde</Label>
          <Input
            aria-describedby={invalid ? errorId : undefined}
            aria-invalid={invalid}
            id={fromId}
            name="dateFrom"
            max={dates.to || undefined}
            onChange={(event) =>
              onChange({ ...dates, from: event.target.value }, null)
            }
            type="date"
            value={dates.from}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={toId}>Hasta</Label>
          <Input
            aria-describedby={invalid ? errorId : undefined}
            aria-invalid={invalid}
            id={toId}
            name="dateTo"
            min={dates.from || undefined}
            onChange={(event) =>
              onChange({ ...dates, to: event.target.value }, null)
            }
            type="date"
            value={dates.to}
          />
        </div>
      </div>
      {invalid ? (
        <p className="text-destructive text-sm" id={errorId} role="alert">
          La fecha final debe ser igual o posterior a la inicial.
        </p>
      ) : null}
      <div className="flex flex-wrap gap-1">
        {DATE_PRESETS.map((months) => (
          <Button
            aria-pressed={preset === months}
            key={months}
            onClick={() => onChange(lastMonths(months), months)}
            size="sm"
            type="button"
            variant={preset === months ? "default" : "outline"}
          >
            {months} meses
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

function FilterForm({
  product,
  providers,
  activeFilters,
  selected,
  defaultDates,
  onApply,
  onClose,
}: FilterProps & { onClose: () => void }) {
  const [filters, setFilters] = useState(activeFilters);
  const [providerIds, setProviderIds] = useState([...selected]);
  const presentationInputId = useId();
  const dates = filters.dates ?? defaultDates;

  const invalidDates =
    dates.from !== "" && dates.to !== "" && dates.from > dates.to;

  const choices = comparisonProviders(product, providers, filters);
  const allowed = new Set(choices.map(({ id }) => id));
  const chosen = providerIds.filter((id) => allowed.has(id));

  const units = presentationSizes(product, filters.archived).map(
    ({ id, label }) => ({ value: id, label })
  );

  const current = selectedPresentation(product, filters);

  return (
    <form
      className="flex min-h-0 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();

        if (!invalidDates) {
          onApply(filters, chosen);
          onClose();
        }
      }}
    >
      <div className="flex min-h-0 flex-col gap-4 overflow-auto overscroll-contain p-1">
        <DateFields
          dates={dates}
          invalid={invalidDates}
          onChange={(range, datePreset) =>
            setFilters({ ...filters, dates: range, datePreset })
          }
          preset={filters.dates ? filters.datePreset : 12}
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor={presentationInputId}>
            Contenido de la presentación
          </Label>
          <ReactSelect
            inputId={presentationInputId}
            noOptionsMessage={() => "No hay presentaciones disponibles"}
            onChange={(option) =>
              setFilters({ ...filters, presentationId: option?.value })
            }
            options={units}
            value={units.find(({ value }) => value === current?.id)}
          />
        </div>
        <fieldset className="flex flex-wrap gap-x-4 gap-y-2">
          <legend className="mb-2 text-sm font-medium">
            Opciones de gráfica
          </legend>
          <Label>
            <input
              checked={filters.mode === "difference"}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  mode: event.target.checked ? "difference" : "absolute",
                })
              }
              type="checkbox"
            />{" "}
            Diferencia vs. el más barato
          </Label>
          <Label>
            <input
              checked={filters.average ?? false}
              disabled={filters.mode === "difference"}
              onChange={(event) =>
                setFilters({ ...filters, average: event.target.checked })
              }
              type="checkbox"
            />{" "}
            Promedio
          </Label>
          <Label>
            <input
              checked={filters.band ?? false}
              disabled={filters.mode === "difference"}
              onChange={(event) =>
                setFilters({ ...filters, band: event.target.checked })
              }
              type="checkbox"
            />{" "}
            Banda mín.–máx.
          </Label>
          <Label>
            <input
              checked={filters.archived ?? false}
              onChange={(event) =>
                setFilters({ ...filters, archived: event.target.checked })
              }
              type="checkbox"
            />{" "}
            Mostrar archivados
          </Label>
        </fieldset>
        <ProviderComparison
          onChange={setProviderIds}
          providers={choices}
          selected={chosen}
        />
      </div>
      <DialogFooter>
        <Button
          onClick={() => {
            setFilters({});
            setProviderIds([]);
          }}
          type="button"
          variant="ghost"
        >
          Restablecer
        </Button>
        <Button onClick={onClose} type="button" variant="outline">
          Cancelar
        </Button>
        <Button disabled={invalidDates} type="submit">
          Aplicar filtros
        </Button>
      </DialogFooter>
    </form>
  );
}

function dateRangeLabel(dates: ChartDateRange) {
  const from =
    dates.from && chartTickDate.format(new Date(`${dates.from}T00:00:00`));

  const to = dates.to && chartTickDate.format(new Date(`${dates.to}T00:00:00`));

  if (from && to) {
    return `${from} – ${to}`;
  }

  if (from) {
    return `Desde ${from}`;
  }

  return to ? `Hasta ${to}` : "Todas las fechas";
}

export function PriceEvolutionFilterDialog(props: FilterProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger
        render={<Button size="sm" type="button" variant="outline" />}
      >
        <SlidersHorizontal aria-hidden /> Filtros
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Filtros de la gráfica</DialogTitle>
          <DialogDescription>{props.product.label}</DialogDescription>
        </DialogHeader>
        {open ? <FilterForm {...props} onClose={() => setOpen(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

export function PriceEvolutionFilterChips({
  activeFilters,
  product,
  onFiltersChange,
}: {
  activeFilters: EvolutionFilters;
  product: EvolutionProduct;
  onFiltersChange: (filters: EvolutionFilters) => void;
}) {
  const { dates, presentationId, mode, average, band, archived } =
    activeFilters;

  const presentation = product.presentations.find(
    ({ id }) => id === presentationId
  );

  const chips = [
    {
      key: "dates",
      label: dates ? dateRangeLabel(dates) : undefined,
    },
    { key: "presentationId", label: presentation?.label },
    {
      key: "mode",
      label: mode === "difference" ? "Diferencia vs. el más barato" : undefined,
    },
    {
      key: "average",
      label: average && mode !== "difference" ? "Promedio" : undefined,
    },
    {
      key: "band",
      label: band && mode !== "difference" ? "Banda mín.–máx." : undefined,
    },
    { key: "archived", label: archived ? "Archivados" : undefined },
  ] as const;

  return (
    <div className="flex flex-wrap items-center gap-2 empty:hidden">
      {chips.flatMap(({ key, label }) =>
        label
          ? [
              <Button
                aria-label={`Quitar filtro ${label}`}
                key={key}
                onClick={() => {
                  const next = { ...activeFilters };
                  Reflect.deleteProperty(next, key);

                  if (key === "dates") {
                    delete next.datePreset;
                  }

                  onFiltersChange(next);
                }}
                size="sm"
                type="button"
                variant="secondary"
              >
                {label}
                <X aria-hidden />
              </Button>,
            ]
          : []
      )}
    </div>
  );
}
