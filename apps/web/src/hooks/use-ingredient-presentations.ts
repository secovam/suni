import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

export function useCreateIngredientPresentation() {
  return useMutation(
    orpc.ingredientPresentations.create.mutationOptions({
      onSuccess: () => toast.success("Presentación creada"),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useUpdateIngredientPresentation() {
  return useMutation(
    orpc.ingredientPresentations.update.mutationOptions({
      onSuccess: () => toast.success("Presentación actualizada"),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useSetIngredientPresentationArchived() {
  return useMutation(
    orpc.ingredientPresentations.setArchived.mutationOptions({
      onSuccess: (_data, input) =>
        toast.success(
          input.archived
            ? "Presentación archivada"
            : "Presentación desarchivada"
        ),
      onError: (error) => toast.error(error.message),
    })
  );
}
