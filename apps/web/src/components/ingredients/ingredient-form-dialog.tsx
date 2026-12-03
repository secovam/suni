import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@suni/ui/components/dialog";
import type { RefObject } from "react";

import { IngredientForm } from "./ingredient-form";

interface IngredientFormDialogProps {
  /** Absent to create a new ingredient. */
  ingredient?: AppRouterOutputs["ingredients"]["get"];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (ingredientId: string) => void;
  finalFocus?: RefObject<HTMLElement | null>;
}

export function IngredientFormDialog({
  ingredient,
  open,
  onOpenChange,
  onSuccess,
  finalFocus,
}: IngredientFormDialogProps) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto"
        finalFocus={finalFocus}
      >
        <DialogHeader>
          <DialogTitle>
            {ingredient ? "Editar ingrediente" : "Nuevo ingrediente"}
          </DialogTitle>
          <DialogDescription>
            {ingredient
              ? ingredient.name
              : "Registra una sustancia en el catálogo. Después podrás agregar sus proveedores."}
          </DialogDescription>
        </DialogHeader>
        <IngredientForm
          ingredient={ingredient}
          key={ingredient?.id ?? "new"}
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
