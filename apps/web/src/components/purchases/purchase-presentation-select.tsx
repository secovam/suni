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
    { value: "", label: "Base" },
    ...(unavailableLabel
      ? [
          {
            value,
            label: `${unavailableLabel} (no disponible)`,
            isDisabled: true,
          },
        ]
      : []),
    ...ingredient.presentations.map((presentation) => ({
      value: presentation.id,
      label: presentationLabel(presentation, ingredient.unit),
    })),
  ];

  return (
    <ReactSelect
      aria-label={`Presentación de ${ingredient.name}`}
      isDisabled={disabled}
      isSearchable={false}
      onChange={(option) => {
        if (option) {
          onChange(option.value);
        }
      }}
      options={options}
      value={options.find((option) => option.value === value) ?? null}
    />
  );
}
