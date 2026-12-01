import type {
  AppRouterInputs,
  AppRouterOutputs,
} from "@suni/api/routers/index";
import {
  INGREDIENT_UNITS,
  INGREDIENT_UNIT_LABELS,
} from "@suni/db/schema/ingredient-enums";
import { ingredientSchema } from "@suni/db/validation/ingredients";
import { Button } from "@suni/ui/components/button";
import { revalidateLogic } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { useAppForm } from "@/components/form/use-app-form";
import {
  useCreateIngredient,
  useUpdateIngredient,
} from "@/hooks/use-ingredients";

const UNIT_OPTIONS = INGREDIENT_UNITS.map((unit) => ({
  label: INGREDIENT_UNIT_LABELS[unit],
  value: unit,
}));

const EMPTY_VALUES: AppRouterInputs["ingredients"]["create"] = {
  name: "",
  unit: "g",
  imageUrl: "",
};

interface IngredientFormProps {
  ingredient?: AppRouterOutputs["ingredients"]["get"];
  onCancel?: () => void;
  onSuccess?: () => void;
}

export function IngredientForm({
  ingredient,
  onCancel,
  onSuccess,
}: IngredientFormProps) {
  const navigate = useNavigate();
  const create = useCreateIngredient();
  const update = useUpdateIngredient();
  const submitting = create.isPending || update.isPending;

  const form = useAppForm({
    defaultValues: ingredient
      ? {
          name: ingredient.name,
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
          {
            onSuccess:
              onSuccess ??
              (() =>
                navigate({
                  to: "/ingredients/$ingredientId",
                  params: { ingredientId: ingredient.id },
                })),
          }
        );

        return;
      }

      create.mutate(fields, {
        onSuccess: () => navigate({ to: "/ingredients" }),
      });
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
      <fieldset className="grid gap-4 lg:grid-cols-2">
        <legend className="text-foreground mb-4 text-lg font-semibold">
          Datos generales
        </legend>
        <form.AppField name="name">
          {(field) => (
            <field.TextField label="Nombre de la sustancia" required />
          )}
        </form.AppField>
        <form.AppField name="unit">
          {(field) => (
            <field.SelectField
              hint={
                ingredient?.unitLocked
                  ? "No se puede cambiar porque ya tiene proveedores o compras"
                  : null
              }
              label="Unidad de medida"
              options={UNIT_OPTIONS}
              readOnly={ingredient?.unitLocked}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="imageUrl">
          {(field) => (
            <field.TextField inputMode="url" label="URL de la imagen" />
          )}
        </form.AppField>
      </fieldset>
      <div className="flex justify-end gap-3">
        {onCancel ? (
          <Button onClick={onCancel} type="button" variant="outline">
            Cancelar
          </Button>
        ) : (
          <Button
            nativeButton={false}
            render={
              ingredient ? (
                <Link
                  params={{ ingredientId: ingredient.id }}
                  to="/ingredients/$ingredientId"
                />
              ) : (
                <Link to="/ingredients" />
              )
            }
            variant="outline"
          >
            Cancelar
          </Button>
        )}
        <Button disabled={submitting} type="submit">
          {submitting ? <Loader2 aria-hidden className="animate-spin" /> : null}
          {ingredient ? "Guardar" : "Crear"}
        </Button>
      </div>
    </form>
  );
}
