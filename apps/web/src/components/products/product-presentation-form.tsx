import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  PRODUCT_UNITS,
  PRODUCT_UNIT_LABELS,
} from "@suni/db/schema/product-enums";
import { productPresentationSchema } from "@suni/db/validation/product-presentations";
import { revalidateLogic } from "@tanstack/react-form";

import { DialogForm } from "@/components/form/dialog-form";
import {
  PRESENTATION_FIELDS,
  PresentationFields,
} from "@/components/form/presentation-fields";
import { useAppForm } from "@/components/form/use-app-form";
import {
  useCreateProductPresentation,
  useUpdateProductPresentation,
} from "@/hooks/use-product-presentations";

const UNIT_OPTIONS = PRODUCT_UNITS.map((value) => ({
  value,
  label: PRODUCT_UNIT_LABELS[value],
}));

type Product = AppRouterOutputs["products"]["get"];

type Presentation = Product["presentations"][number];

interface ProductPresentationFormProps {
  product: Product;
  presentation?: Presentation;
  onClose: () => void;
}

export function ProductPresentationForm({
  product,
  presentation,
  onClose,
}: ProductPresentationFormProps) {
  const create = useCreateProductPresentation();
  const update = useUpdateProductPresentation();
  const saving = create.isPending || update.isPending;

  const form = useAppForm({
    defaultValues: {
      productId: product.id,
      name: presentation?.name ?? "",
      content: presentation?.content ?? "",
      price: presentation?.price ?? "",
      unit: presentation?.unit ?? PRODUCT_UNITS[0],
      imageUrl: presentation?.imageUrl ?? "",
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: productPresentationSchema },
    onSubmit: ({ value }) => {
      if (presentation) {
        update.mutate(
          {
            id: presentation.id,
            name: value.name,
            content: value.content,
            price: value.price,
            unit: value.unit,
            imageUrl: value.imageUrl,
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
        contentLabel="Contenido"
        disabled={saving}
        fields={PRESENTATION_FIELDS}
        form={form}
      />
      <form.AppField name="unit">
        {(field) => (
          <field.SelectField
            label="Unidad"
            options={UNIT_OPTIONS}
            required
            readOnly={saving}
          />
        )}
      </form.AppField>
      <form.AppField name="imageUrl">
        {(field) => (
          <field.TextField
            label="URL de la imagen"
            inputMode="url"
            disabled={saving}
          />
        )}
      </form.AppField>
    </DialogForm>
  );
}
