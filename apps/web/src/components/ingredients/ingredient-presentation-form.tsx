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

type Ingredient = AppRouterOutputs["ingredients"]["get"];

type Presentation = Ingredient["presentations"][number];

interface IngredientPresentationFormProps {
  ingredient: Ingredient;
  presentation?: Presentation;
  onClose: () => void;
}

export function IngredientPresentationForm({
  ingredient,
  presentation,
  onClose,
}: IngredientPresentationFormProps) {
  const create = useCreateIngredientPresentation();
  const update = useUpdateIngredientPresentation();
  const saving = create.isPending || update.isPending;

  const form = useAppForm({
    defaultValues: {
      ingredientId: ingredient.id,
      name: presentation?.name ?? "",
      content: presentation?.content ?? "",
      price: presentation?.price ?? "",
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: ingredientPresentationSchema },
    onSubmit: ({ value }) => {
      if (presentation) {
        update.mutate(
          {
            id: presentation.id,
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
        <Button disabled={saving} type="submit">
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
