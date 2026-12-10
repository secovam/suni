import type { AppRouterOutputs } from "@suni/api/routers/index";
import { productSchema } from "@suni/db/validation/products";
import { Button } from "@suni/ui/components/button";
import { DialogFooter } from "@suni/ui/components/dialog";
import { revalidateLogic } from "@tanstack/react-form";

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
            disabled={saving}
            label="Nombre del producto"
            required
          />
        )}
      </form.AppField>
      <DialogFooter>
        <Button onClick={onCancel} type="button" variant="outline">
          Cancelar
        </Button>
        <Button disabled={saving} type="submit">
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
