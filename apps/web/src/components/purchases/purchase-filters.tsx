import type { AppRouterInputs } from "@suni/api/routers/index";
import { Button } from "@suni/ui/components/button";
import { Input } from "@suni/ui/components/input";
import { Label } from "@suni/ui/components/label";
import { ReactSelect } from "@suni/ui/components/react-select";
import { cn } from "@suni/ui/lib/utils";
import { getRouteApi } from "@tanstack/react-router";
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  CalendarDays,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useState } from "react";

import { FilterBar } from "@/components/shared/filter-bar";
import { useListIngredients } from "@/hooks/use-ingredients";
import { useListSuppliers } from "@/hooks/use-suppliers";

type Filters = AppRouterInputs["purchases"]["list"];

const routeApi = getRouteApi("/_auth/purchases/");

export function PurchaseFilters() {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const suppliers = useListSuppliers({ status: "all" });
  const ingredients = useListIngredients({ status: "all" });
  const ascending = search.sortOrder === "asc";
  const SortIcon = ascending ? ArrowUpNarrowWide : ArrowDownWideNarrow;
  const { status, ...applied } = search;
  const hasFilters = Object.values(applied).some(Boolean);

  // Phones show only the folio search; these count on the "Filtros" toggle.
  const hiddenCount = [
    search.supplierId,
    search.ingredientId,
    search.dateFrom,
    search.dateTo,
  ].filter(Boolean).length;

  const [open, setOpen] = useState(false);

  const supplierOptions =
    suppliers.data?.map(({ id, name }) => ({ value: id, label: name })) ?? [];

  const ingredientOptions =
    ingredients.data?.map(({ id, name }) => ({ value: id, label: name })) ?? [];

  function change(filters: Filters) {
    navigate({
      search: (current) => ({ ...current, ...filters }),
      replace: true,
    });
  }

  return (
    <section aria-label="Filtros de órdenes de compra" className="border-b">
      <div className="flex items-center gap-2 p-3 md:hidden">
        <div className="min-w-0 flex-1">
          <FilterBar
            onSearchChange={(folio) =>
              change({ folio: folio.slice(0, 100) || undefined })
            }
            search={search.folio ?? ""}
            searchLabel="Buscar por folio"
          />
        </div>
        <Button
          aria-controls="purchase-filters-more"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          type="button"
          variant="outline"
        >
          <SlidersHorizontal aria-hidden />
          Filtros
          {hiddenCount > 0 ? (
            <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-xs tabular-nums">
              {hiddenCount}
            </span>
          ) : null}
        </Button>
      </div>
      <div
        className={cn(
          "gap-3 border-t p-3 md:grid md:border-t-0 md:p-4",
          open ? "grid" : "hidden"
        )}
        id="purchase-filters-more"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="hidden md:block">
            <FilterBar
              onSearchChange={(folio) =>
                change({ folio: folio.slice(0, 100) || undefined })
              }
              search={search.folio ?? ""}
              searchLabel="Buscar por folio"
            />
          </div>
          <ReactSelect
            aria-label="Filtrar por proveedor"
            isClearable
            isLoading={suppliers.isPending}
            noOptionsMessage={() => "No se encontraron proveedores"}
            onChange={(option) => change({ supplierId: option?.value })}
            options={supplierOptions}
            placeholder="Todos los proveedores"
            value={
              supplierOptions.find(
                ({ value }) => value === search.supplierId
              ) ?? null
            }
          />
          <ReactSelect
            aria-label="Filtrar por ingrediente"
            isClearable
            isLoading={ingredients.isPending}
            noOptionsMessage={() => "No se encontraron ingredientes"}
            onChange={(option) => change({ ingredientId: option?.value })}
            options={ingredientOptions}
            placeholder="Todos los ingredientes"
            value={
              ingredientOptions.find(
                ({ value }) => value === search.ingredientId
              ) ?? null
            }
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <legend className="sr-only">Rango de fechas</legend>
            <CalendarDays
              aria-hidden
              className="text-muted-foreground hidden size-4 sm:block"
            />
            <div className="flex items-center gap-2">
              <Label htmlFor="purchase-filter-from">Desde</Label>
              <div className="w-36">
                <Input
                  id="purchase-filter-from"
                  max={search.dateTo}
                  onChange={(event) =>
                    change({ dateFrom: event.target.value || undefined })
                  }
                  type="date"
                  value={search.dateFrom ?? ""}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="purchase-filter-to">Hasta</Label>
              <div className="w-36">
                <Input
                  id="purchase-filter-to"
                  min={search.dateFrom}
                  onChange={(event) =>
                    change({ dateTo: event.target.value || undefined })
                  }
                  type="date"
                  value={search.dateTo ?? ""}
                />
              </div>
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() =>
                change({ sortOrder: ascending ? undefined : "asc" })
              }
              size="sm"
              type="button"
              variant="outline"
            >
              <SortIcon aria-hidden />
              {ascending ? "Más antiguas primero" : "Más recientes primero"}
            </Button>
            {hasFilters ? (
              <Button
                onClick={() => navigate({ search: { status }, replace: true })}
                size="sm"
                type="button"
                variant="ghost"
              >
                <X aria-hidden /> Limpiar filtros
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      {suppliers.isError || ingredients.isError ? (
        <p className="text-destructive border-t px-4 py-2 text-sm" role="alert">
          No se pudieron cargar todas las opciones de filtro.
        </p>
      ) : null}
    </section>
  );
}
