import { Button } from "@suni/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@suni/ui/components/table";

import { historyMoney, historyPercent } from "./price-history-series";
import type { SeriesSummary } from "./use-chart-data";

function money(value: number | null) {
  return value === null ? "—" : historyMoney.format(value);
}

export function SupplierPriceSummaryTable({
  summaries,
  focused,
  onFocus,
  open,
  onOpenChange,
}: {
  summaries: SeriesSummary[];
  focused: string | null;
  onFocus: (id: string | null) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <details
      className="rounded-lg border p-3"
      onToggle={(event) => onOpenChange(event.currentTarget.open)}
      open={open}
    >
      <summary className="cursor-pointer text-sm font-medium">
        Ver detalle
      </summary>
      <Table aria-label="Detalle de las series visibles">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Proveedor</TableHead>
            <TableHead className="text-right" scope="col">
              Precio actual
            </TableHead>
            <TableHead className="text-right" scope="col">
              Mín
            </TableHead>
            <TableHead className="text-right" scope="col">
              Máx
            </TableHead>
            <TableHead className="text-right" scope="col">
              Variación %
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {summaries.map((row) => (
            <TableRow
              key={row.series.id}
              data-state={focused === row.series.id ? "selected" : undefined}
            >
              <TableCell>
                <Button
                  aria-pressed={focused === row.series.id}
                  onClick={() =>
                    onFocus(focused === row.series.id ? null : row.series.id)
                  }
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  {row.series.label}
                </Button>
              </TableCell>
              <TableCell className="text-right">
                <span className="tabular-nums">{money(row.current)}</span>
              </TableCell>
              <TableCell className="text-right">
                <span className="tabular-nums">{money(row.min)}</span>
              </TableCell>
              <TableCell className="text-right">
                <span className="tabular-nums">{money(row.max)}</span>
              </TableCell>
              <TableCell className="text-right">
                <span className="tabular-nums">
                  {row.variation === null
                    ? "—"
                    : historyPercent.format(row.variation)}
                </span>
              </TableCell>
            </TableRow>
          ))}
          {summaries.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>No hay precios disponibles.</TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>
    </details>
  );
}
