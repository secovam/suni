import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { ingredientPresentationSchema } from "@suni/db/validation/ingredient-presentations";
import { Button } from "@suni/ui/components/button";
import { DialogFooter } from "@suni/ui/components/dialog";
import { revalidateLogic } from "@tanstack/react-form";

import { useAppForm } from "@/components/form/use-app-form";
import {
  useCreateIngredientPresentation,
  useUpdateIngredientPresentation,
} from "@/hooks/use-ingredient-presentations";
import { useListSuppliers } from "@/hooks/use-suppliers";

type Ingredient = AppRouterOutputs["ingredients"]["get"];

type Presentation = Ingredient["presentations"][number];

interface IngredientPresentationFormProps {
  ingredient: Ingredient;
  presentation?: Presentation;
  template?: Presentation;
  onClose: () => void;
}

function SupplierAvailability({
  assigned,
  empty,
  isError,
  isPending,
}: {
  assigned: boolean;
  empty: boolean;
  isError: boolean;
  isPending: boolean;
}) {
  if (assigned) {
    return null;
  }

  if (isError) {
    return (
      <p className="text-destructive text-sm" role="alert">
        No se pudieron cargar los proveedores.
      </p>
    );
  }

  if (isPending) {
    return (
      <output className="text-muted-foreground text-sm">
        Cargando proveedores…
      </output>
    );
  }

  return empty ? (
    <p className="text-muted-foreground text-sm">
      No hay proveedores activos disponibles para esta presentación.
    </p>
  ) : null;
}

function supplierIdsForPresentation(
  ingredient: Ingredient,
  template: Presentation | undefined
) {
  if (!template) {
    return new Set<string>();
  }

  const name = template.name.toLowerCase();

  return new Set(
    ingredient.presentations.flatMap((item) =>
      item.offer && item.name.toLowerCase() === name
        ? [item.offer.supplier.id]
        : []
    )
  );
}

export function IngredientPresentationForm({
  ingredient,
  presentation,
  template,
  onClose,
}: IngredientPresentationFormProps) {
  const create = useCreateIngredientPresentation();
  const update = useUpdateIngredientPresentation();
  const saving = create.isPending || update.isPending;
  const supplier = presentation?.offer?.supplier;
  const suppliers = useListSuppliers({ status: "active" });

  const unavailableSuppliers = supplierIdsForPresentation(ingredient, template);
  const source = presentation ?? template;

  const options = supplier
    ? [{ value: supplier.id, label: supplier.name }]
    : (suppliers.data ?? []).flatMap(({ id, name }) =>
        unavailableSuppliers.has(id) ? [] : [{ value: id, label: name }]
      );

  const form = useAppForm({
    defaultValues: {
      ingredientId: ingredient.id,
      supplierId: supplier?.id ?? "",
      name: source?.name ?? "",
      content: source?.content ?? "",
      price: presentation?.price ?? "",
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: ingredientPresentationSchema },
    onSubmit: ({ value }) => {
      if (presentation) {
        update.mutate(
          {
            id: presentation.id,
            supplierId: value.supplierId,
            name: value.name,
            content: value.content,
            price: value.price,
          },
          { onSuccess: onClose }
        );

        return;
      }

      create.mutate(value, { onSuccess: onClose });
    },
  });

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.AppField name="supplierId">
        {(field) => (
          <field.SelectField
            label="Proveedor"
            options={options}
            readOnly={supplier !== undefined || options.length === 0}
            required
          />
        )}
      </form.AppField>
      <SupplierAvailability
        assigned={Boolean(supplier)}
        empty={options.length === 0}
        isError={suppliers.isError}
        isPending={suppliers.isPending}
      />
      {template ? null : (
        <>
          <form.AppField name="name">
            {(field) => (
              <field.TextField
                label="Nombre de la presentación"
                disabled={saving}
                required
              />
            )}
          </form.AppField>
          <form.AppField name="content">
            {(field) => (
              <field.TextField
                label={`Contenido (${DISPLAY_UNITS[ingredient.unit]})`}
                inputMode="decimal"
                disabled={saving}
                required
              />
            )}
          </form.AppField>
        </>
      )}
      <form.AppField name="price">
        {(field) => (
          <field.TextField
            label="Precio por envase (MXN)"
            inputMode="decimal"
            disabled={saving}
            required
          />
        )}
      </form.AppField>
      <DialogFooter>
        <Button
          disabled={saving}
          onClick={onClose}
          type="button"
          variant="outline"
        >
          Cancelar
        </Button>
        <Button disabled={saving || options.length === 0} type="submit">
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
