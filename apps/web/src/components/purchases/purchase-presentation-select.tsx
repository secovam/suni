import type { AppRouterOutputs } from "@suni/api/routers/index";
import { presentationLabel } from "@suni/db/validation/ingredient-presentations";
import { purchaseLineKey } from "@suni/db/validation/purchase-orders";

type Supply = AppRouterOutputs["ingredientSuppliers"]["list"][number];

interface PurchasePresentationSelectProps {
  supply: Supply;
  value: string;
  selected: ReadonlySet<string>;
  disabled: boolean;
  unavailableLabel?: string;
  onChange: (value: string) => void;
}

export function PurchasePresentationSelect({
  supply,
  value,
  selected,
  disabled,
  unavailableLabel,
  onChange,
}: PurchasePresentationSelectProps) {
  const { id: offerId, ingredient } = supply;

  return (
    <select
      aria-label={`Presentación de ${ingredient.name}`}
      className="border-input bg-background max-w-full rounded-md border px-2 py-1 text-sm"
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      value={value}
    >
      <option disabled={value !== "" && selected.has(offerId)} value="">
        Base
      </option>
      {unavailableLabel ? (
        <option disabled value={value}>
          {unavailableLabel} (no disponible)
        </option>
      ) : null}
      {ingredient.presentations.map((presentation) => (
        <option
          disabled={
            value !== presentation.id &&
            selected.has(
              purchaseLineKey({ offerId, presentationId: presentation.id })
            )
          }
          key={presentation.id}
          value={presentation.id}
        >
          {presentationLabel(presentation, ingredient.unit)}
        </option>
      ))}
    </select>
  );
}
