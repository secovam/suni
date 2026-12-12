import type {
  AppRouterInputs,
  AppRouterOutputs,
} from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { ingredientSupplierSchema } from "@suni/db/validation/ingredient-suppliers";
import { fromBasePrice } from "@suni/db/validation/units";
import { Button } from "@suni/ui/components/button";
import { revalidateLogic } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";

import { useAppForm } from "@/components/form/use-app-form";
import {
  useCreateIngredientSupplier,
  useUpdateIngredientSupplier,
} from "@/hooks/use-ingredient-suppliers";
import { useListSuppliers } from "@/hooks/use-suppliers";

type Offer = AppRouterOutputs["ingredientSuppliers"]["list"][number];

// The page already knows the ingredient, so the form only asks for supplier and price.
const offerFormSchema = ingredientSupplierSchema.omit({
  ingredientId: true,
  expectedUnit: true,
});

const PRICE_INPUT_PATTERN = /^\d{0,10}(?:[.,]\d{0,2})?$/u;

type OfferFormValues = Omit<
  AppRouterInputs["ingredientSuppliers"]["create"],
  "ingredientId" | "expectedUnit"
>;

function availableSuppliers(
  suppliers: AppRouterOutputs["suppliers"]["list"],
  taken: ReadonlySet<string>
) {
  const options: { label: string; value: string }[] = [];

  for (const { id, name } of suppliers) {
    if (!taken.has(id)) {
      options.push({ label: name, value: id });
    }
  }

  return options;
}

function SupplierLoadState({
  suppliers,
  empty,
}: {
  suppliers: { isPending: boolean; isError: boolean; refetch: () => void };
  empty: boolean;
}) {
  if (suppliers.isPending) {
    return <output>Cargando proveedores…</output>;
  }

  if (suppliers.isError) {
    return (
      <div className="flex items-center gap-3">
        <p className="text-destructive text-sm" role="alert">
          No se pudieron cargar los proveedores.
        </p>
        <Button
          onClick={() => suppliers.refetch()}
          type="button"
          variant="outline"
        >
          Reintentar
        </Button>
      </div>
    );
  }

  return empty ? (
    <p className="text-muted-foreground text-sm">
      No hay proveedores activos sin una oferta para este ingrediente.
    </p>
  ) : null;
}

interface IngredientOfferFormProps {
  ingredient: Pick<AppRouterOutputs["ingredients"]["get"], "id" | "unit">;
  /** Present when editing the price of an existing offer. */
  offer?: Offer;
  /** Suppliers that already have an offer, archived ones included: a repeated pair is rejected. */
  takenSupplierIds: ReadonlySet<string>;
  onCancel: () => void;
  onSuccess: () => void;
}

export function IngredientOfferForm({
  ingredient,
  offer,
  takenSupplierIds,
  onCancel,
  onSuccess,
}: IngredientOfferFormProps) {
  const create = useCreateIngredientSupplier();
  const update = useUpdateIngredientSupplier();

  const suppliers = useListSuppliers({ status: "active" }, { enabled: !offer });

  const expectedUnit = ingredient.unit;
  const submitting = create.isPending || update.isPending;

  const supplierOptions = offer
    ? [{ label: offer.supplier.name, value: offer.supplierId }]
    : availableSuppliers(suppliers.data ?? [], takenSupplierIds);

  const defaultValues: OfferFormValues = {
    supplierId: offer?.supplierId ?? "",
    price: offer?.price ? fromBasePrice(offer.price, expectedUnit) : "",
  };

  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: offerFormSchema },
    onSubmit: ({ value }) => {
      if (offer) {
        update.mutate(
          { id: offer.id, price: value.price ?? null },
          { onSuccess }
        );

        return;
      }

      create.mutate(
        { ingredientId: ingredient.id, expectedUnit, ...value },
        { onSuccess }
      );
    },
  });

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">Datos de la oferta</legend>
        <form.AppField name="supplierId">
          {(field) => (
            <field.SelectField
              label="Proveedor"
              options={supplierOptions}
              readOnly={offer !== undefined || supplierOptions.length === 0}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="price">
          {(field) => (
            <field.TextField
              hint="Déjalo vacío si todavía no tienes el precio."
              inputMode="decimal"
              label={`Precio por ${DISPLAY_UNITS[expectedUnit]} (MXN)`}
              transform={(value) =>
                PRICE_INPUT_PATTERN.test(value)
                  ? value
                  : (field.state.value ?? "")
              }
            />
          )}
        </form.AppField>
      </fieldset>
      {offer ? null : (
        <SupplierLoadState
          empty={supplierOptions.length === 0}
          suppliers={suppliers}
        />
      )}
      <div className="flex justify-end gap-3">
        <Button
          disabled={submitting}
          onClick={onCancel}
          type="button"
          variant="outline"
        >
          Cancelar
        </Button>
        <Button
          disabled={submitting || supplierOptions.length === 0}
          type="submit"
        >
          {submitting ? <Loader2 aria-hidden className="animate-spin" /> : null}
          {offer ? "Guardar" : "Agregar"}
        </Button>
      </div>
    </form>
  );
}
