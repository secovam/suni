import type { AppRouterInputs } from "@suni/api/routers/index";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

export function useListPurchaseOrders(
  input: AppRouterInputs["purchaseOrders"]["list"]
) {
  return useQuery(
    orpc.purchaseOrders.list.queryOptions({
      input,
      placeholderData: keepPreviousData,
    })
  );
}

export function purchaseOrderQueryOptions(id: string) {
  return orpc.purchaseOrders.get.queryOptions({ input: { id } });
}

export function useGetPurchaseOrder(id: string) {
  return useSuspenseQuery(purchaseOrderQueryOptions(id));
}

export function useCancelPurchaseOrder() {
  return useMutation(
    orpc.purchaseOrders.cancel.mutationOptions({
      onSuccess: () => toast.success("Orden cancelada"),
      onError: (error) => toast.error(error.message),
    })
  );
}
