import type { AppRouterOutputs } from "@suni/api/routers/index";
import { productSchema } from "@suni/db/validation/products";
import { revalidateLogic } from "@tanstack/react-form";

import { DialogForm } from "@/components/form/dialog-form";
import { useAppForm } from "@/components/form/use-app-form";
import { useCreateProduct, useUpdateProduct } from "@/hooks/use-products";

export type EditableProduct = Pick<
  AppRouterOutputs["products"]["get"],
  "id" | "name"
>;

export function ProductForm({
  product,
  onCancel,
  onSuccess,
}: {
  product?: EditableProduct;
  onCancel: () => void;
  onSuccess: (id: string) => void;
}) {
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const saving = create.isPending || update.isPending;

  const form = useAppForm({
    defaultValues: { name: product?.name ?? "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: productSchema },
    onSubmit: ({ value }) => {
      const options = { onSuccess: ({ id }: { id: string }) => onSuccess(id) };

      if (product) {
        update.mutate({ id: product.id, ...value }, options);
      } else {
        create.mutate(value, options);
      }
    },
  });

  return (
    <DialogForm
      onCancel={onCancel}
      onSubmit={() => form.handleSubmit()}
      saving={saving}
    >
      <form.AppField name="name">
        {(field) => (
          <field.TextField
            disabled={saving}
            label="Nombre del producto"
            required
          />
        )}
      </form.AppField>
    </DialogForm>
  );
}
