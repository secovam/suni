import type { AppRouterOutputs } from "@suni/api/routers/index";
import { DISPLAY_UNITS } from "@suni/db/schema/ingredient-enums";
import { ingredientPresentationSchema } from "@suni/db/validation/ingredient-presentations";
import { revalidateLogic } from "@tanstack/react-form";

import { DialogForm } from "@/components/form/dialog-form";
import {
  PRESENTATION_FIELDS,
  PresentationFields,
} from "@/components/form/presentation-fields";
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
    <DialogForm
      onCancel={onClose}
      onSubmit={() => form.handleSubmit()}
      saving={saving}
    >
      <PresentationFields
        contentLabel={`Contenido (${DISPLAY_UNITS[ingredient.unit]})`}
        disabled={saving}
        fields={PRESENTATION_FIELDS}
        form={form}
      />
    </DialogForm>
  );
}
