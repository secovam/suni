import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  PRODUCT_UNITS,
  PRODUCT_UNIT_LABELS,
} from "@suni/db/schema/product-enums";
import { productPresentationSchema } from "@suni/db/validation/product-presentations";
import { Button } from "@suni/ui/components/button";
import { DialogFooter } from "@suni/ui/components/dialog";
import { revalidateLogic } from "@tanstack/react-form";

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
            label="Contenido"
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
      <DialogFooter>
        <Button onClick={onClose} type="button" variant="outline">
          Cancelar
        </Button>
        <Button disabled={saving} type="submit">
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
