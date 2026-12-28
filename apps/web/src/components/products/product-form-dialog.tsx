import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@suni/ui/components/dialog";
import type { RefObject } from "react";

import { ProductForm } from "./product-form";
import type { EditableProduct } from "./product-form";

interface ProductFormDialogProps {
  product?: EditableProduct;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (productId: string) => void;
  finalFocus?: RefObject<HTMLElement | null>;
}

export function ProductFormDialog({
  product,
  open,
  onOpenChange,
  onSuccess,
  finalFocus,
}: ProductFormDialogProps) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto"
        finalFocus={finalFocus}
      >
        <DialogHeader>
          <DialogTitle>
            {product ? "Editar producto" : "Nuevo producto"}
          </DialogTitle>
          <DialogDescription>
            {product
              ? product.name
              : "Después de guardar el producto podrás agregar sus presentaciones."}
          </DialogDescription>
        </DialogHeader>
        <ProductForm
          product={product}
          key={product?.id ?? "new"}
          onCancel={() => onOpenChange(false)}
          onSuccess={(id) => {
            onOpenChange(false);
            onSuccess?.(id);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
