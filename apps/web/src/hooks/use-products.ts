import type { AppRouterInputs } from "@suni/api/routers/index";
import { useMutation, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

export function useListProducts(params: AppRouterInputs["products"]["list"]) {
  return useQuery(orpc.products.list.queryOptions({ input: params }));
}

export function useCreateProduct() {
  return useMutation(
    orpc.products.create.mutationOptions({
      onSuccess: () => toast.success("Producte creado"),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function productQueryOptions(id: string) {
  return orpc.products.get.queryOptions({ input: { id } });
}

export function useGetProduct(id: string) {
  return useSuspenseQuery(productQueryOptions(id));
}

export function useUpdateProduct() {
  return useMutation(
    orpc.products.update.mutationOptions({
      onSuccess: () => toast.success("Producte actualizado"),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useSetProductArchived() {
  return useMutation(
    orpc.products.setArchived.mutationOptions({
      onSuccess: (_data, { archived }) =>
        toast.success(
          archived ? "Producte archivado" : "Producte desarchivado"
        ),
      onError: (error) => toast.error(error.message),
    })
  );
}
