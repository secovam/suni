import { Button } from "@suni/ui/components/button";
import { Label } from "@suni/ui/components/label";
import { ReactSelect } from "@suni/ui/components/react-select";
import { useId } from "react";

import type { EvolutionProvider } from "./price-evolution-data";

export function ProviderComparison({
  providers,
  selected,
  onChange,
}: {
  providers: EvolutionProvider[];
  selected: readonly string[];
  onChange: (ids: string[]) => void;
}) {
  const inputId = useId();

  const options = providers.map(({ id, label, archived }) => ({
    value: id,
    label: archived ? `${label} (archivado)` : label,
  }));

  const byId = new Map(options.map((option) => [option.value, option]));

  const selectedOptions = selected.flatMap((id) => {
    const option = byId.get(id);

    return option ? [option] : [];
  });

  return (
    <section
      aria-label="Proveedores de este producto"
      className="bg-card flex flex-col gap-3 rounded-xl border p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={inputId}>Proveedores a comparar</Label>
        <Button
          disabled={options.length === 0 || selected.length === options.length}
          onClick={() => onChange(options.map(({ value }) => value))}
          size="sm"
          type="button"
          variant="outline"
        >
          Seleccionar todos
        </Button>
      </div>
      <ReactSelect
        inputId={inputId}
        isClearable
        isMulti
        isDisabled={options.length === 0}
        noOptionsMessage={() => "No hay más proveedores disponibles"}
        onChange={(items) => onChange(items.map(({ value }) => value))}
        options={options}
        menuPlacement="auto"
        placeholder="Buscar proveedor…"
        value={selectedOptions}
      />
      {options.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No hay otros proveedores con precios registrados para este contenido.
        </p>
      ) : null}
    </section>
  );
}
