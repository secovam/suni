import type { AppRouterOutputs } from "@suni/api/routers/index";
import { presentationLabel } from "@suni/db/validation/ingredient-presentations";
import { ReactSelect } from "@suni/ui/components/react-select";

type Supply = AppRouterOutputs["ingredientSuppliers"]["list"][number];

interface PurchasePresentationSelectProps {
  supply: Supply;
  value: string;
  disabled: boolean;
  unavailableLabel?: string;
  onChange: (value: string) => void;
}

export function PurchasePresentationSelect({
  supply,
  value,
  disabled,
  unavailableLabel,
  onChange,
}: PurchasePresentationSelectProps) {
  const { ingredient } = supply;

  const options = [
    { label: "Base", value: "", disabled: false },
    ...ingredient.presentations.map((presentation) => ({
      label: presentationLabel(presentation, ingredient.unit),
      value: presentation.id,
      disabled: false,
    })),
  ];

  if (unavailableLabel) {
    options.push({
      label: `${unavailableLabel} (no disponible)`,
      value,
      disabled: true,
    });
  }

  return (
    <ReactSelect
      aria-label={`Presentación de ${ingredient.name} de ${supply.supplier.name}`}
      isDisabled={disabled}
      isOptionDisabled={(option) => option.disabled}
      menuPlacement="auto"
      menuPosition="fixed"
      noOptionsMessage={() => "No se encontraron presentaciones"}
      onChange={(option) => onChange(option?.value ?? "")}
      options={options}
      value={options.find((option) => option.value === value) ?? null}
    />
  );
}
