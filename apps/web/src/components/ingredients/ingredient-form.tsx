import type {
  AppRouterInputs,
  AppRouterOutputs,
} from "@suni/api/routers/index";
import {
  DISPLAY_UNITS,
  INGREDIENT_CATEGORIES,
  INGREDIENT_CATEGORY_LABELS,
  INGREDIENT_UNITS,
  INGREDIENT_UNIT_LABELS,
} from "@suni/db/schema/ingredient-enums";
import { ingredientSchema } from "@suni/db/validation/ingredients";
import { Button } from "@suni/ui/components/button";
import { DialogFooter } from "@suni/ui/components/dialog";
import { revalidateLogic } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";

import { useAppForm } from "@/components/form/use-app-form";
import {
  useCreateIngredient,
  useUpdateIngredient,
} from "@/hooks/use-ingredients";

import { IngredientImage } from "./ingredient-image";

const CATEGORY_OPTIONS = INGREDIENT_CATEGORIES.map((category) => ({
  label: INGREDIENT_CATEGORY_LABELS[category],
  value: category,
}));

const UNIT_OPTIONS = INGREDIENT_UNITS.map((unit) => ({
  label: INGREDIENT_UNIT_LABELS[unit],
  value: unit,
}));

const EMPTY_VALUES: AppRouterInputs["ingredients"]["create"] = {
  name: "",
  category: "reagent",
  unit: "g",
  imageUrl: "",
};

export type EditableIngredient = Pick<
  AppRouterOutputs["ingredients"]["get"],
  "id" | "name" | "category" | "unit" | "unitLocked" | "imageUrl"
>;

interface IngredientFormProps {
  ingredient?: EditableIngredient;
  onCancel: () => void;
  onSuccess: (ingredientId: string) => void;
}

export function IngredientForm({
  ingredient,
  onCancel,
  onSuccess,
}: IngredientFormProps) {
  const create = useCreateIngredient();
  const update = useUpdateIngredient();
  const submitting = create.isPending || update.isPending;

  const form = useAppForm({
    defaultValues: ingredient
      ? {
          name: ingredient.name,
          category: ingredient.category,
          unit: ingredient.unit,
          imageUrl: ingredient.imageUrl,
        }
      : EMPTY_VALUES,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: ingredientSchema },
    onSubmit: ({ value }) => {
      const fields = ingredientSchema.parse(value);

      if (ingredient) {
        update.mutate(
          { ...fields, id: ingredient.id },
          { onSuccess: () => onSuccess(ingredient.id) }
        );

        return;
      }

      create.mutate(fields, { onSuccess: ({ id }) => onSuccess(id) });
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
      <form.AppField name="name">
        {(field) => <field.TextField label="Nombre de la sustancia" required />}
      </form.AppField>
      <form.AppField name="category">
        {(field) => (
          <field.SelectField
            label="Categoría"
            options={CATEGORY_OPTIONS}
            required
          />
        )}
      </form.AppField>
      <form.Subscribe selector={(state) => state.values.unit}>
        {(unit) => (
          <form.AppField name="unit">
            {(field) => (
              <field.SelectField
                hint={
                  ingredient?.unitLocked
                    ? "No se puede cambiar porque ya tiene proveedores, presentaciones o compras"
                    : `Los precios de sus proveedores se registrarán por ${DISPLAY_UNITS[unit]}`
                }
                label="Unidad de medida"
                options={UNIT_OPTIONS}
                readOnly={ingredient?.unitLocked}
                required
              />
            )}
          </form.AppField>
        )}
      </form.Subscribe>
      <div className="flex items-start gap-3">
        <div className="min-w-0 grow">
          <form.AppField name="imageUrl">
            {(field) => (
              <field.TextField inputMode="url" label="URL de la imagen" />
            )}
          </form.AppField>
        </div>
        <form.Subscribe
          selector={(state) => (state.values.imageUrl ?? "").trim()}
        >
          {(imageUrl) =>
            /^https?:\/\/.+/u.test(imageUrl) ? (
              <IngredientImage alt="" className="mt-6 size-9" src={imageUrl} />
            ) : null
          }
        </form.Subscribe>
      </div>
      <DialogFooter className="mt-2">
        <Button
          disabled={submitting}
          onClick={onCancel}
          type="button"
          variant="outline"
        >
          Cancelar
        </Button>
        <Button disabled={submitting} type="submit">
          {submitting ? <Loader2 aria-hidden className="animate-spin" /> : null}
          {ingredient ? "Guardar cambios" : "Crear ingrediente"}
        </Button>
      </DialogFooter>
    </form>
  );
}
