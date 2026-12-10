import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

export function useCreateProductPresentation() {
  return useMutation(
    orpc.productPresentations.create.mutationOptions({
      onSuccess: () => toast.success("Presentación creada"),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useUpdateProductPresentation() {
  return useMutation(
    orpc.productPresentations.update.mutationOptions({
      onSuccess: () => toast.success("Presentación actualizada"),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useSetProductPresentationArchived() {
  return useMutation(
    orpc.productPresentations.setArchived.mutationOptions({
      onSuccess: (_data, input) =>
        toast.success(
          input.archived ? "Presentación archivada" : "Presentación restaurada"
        ),
      onError: (error) => toast.error(error.message),
    })
  );
}
