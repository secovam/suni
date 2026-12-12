import type { AppRouterInputs } from "@suni/api/routers/index";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

export function useListIngredientSuppliers(
  params: AppRouterInputs["ingredientSuppliers"]["list"]
) {
  return useQuery(
    orpc.ingredientSuppliers.list.queryOptions({ input: params })
  );
}

export function useCreateIngredientSupplier() {
  return useMutation(
    orpc.ingredientSuppliers.create.mutationOptions({
      onSuccess: () => toast.success("Proveedor agregado al ingrediente"),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useUpdateIngredientSupplier() {
  return useMutation(
    orpc.ingredientSuppliers.update.mutationOptions({
      onSuccess: () => toast.success("Precio actualizado"),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useSetIngredientSupplierArchived() {
  return useMutation(
    orpc.ingredientSuppliers.setArchived.mutationOptions({
      onSuccess: (_data, { archived }) =>
        toast.success(archived ? "Oferta archivada" : "Oferta desarchivada"),
      onError: (error) => toast.error(error.message),
    })
  );
}
