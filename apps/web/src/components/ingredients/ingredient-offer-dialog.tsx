import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@suni/ui/components/dialog";
import type { RefObject } from "react";

import { IngredientOfferForm } from "./ingredient-offer-form";

interface IngredientOfferDialogProps extends Pick<
  Parameters<typeof IngredientOfferForm>[0],
  "ingredient" | "offer" | "takenSupplierIds"
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalFocus: RefObject<HTMLElement | null>;
}

export function IngredientOfferDialog({
  open,
  onOpenChange,
  finalFocus,
  ...form
}: IngredientOfferDialogProps) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-xl" finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>
            {form.offer ? "Editar precio" : "Agregar proveedor"}
          </DialogTitle>
          <DialogDescription>
            {form.offer
              ? "Actualiza el precio de este proveedor."
              : "Indica quién vende este ingrediente y a qué precio."}
          </DialogDescription>
        </DialogHeader>
        <IngredientOfferForm
          {...form}
          key={`${form.offer?.id ?? "new"}-${open}`}
          onCancel={() => onOpenChange(false)}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
