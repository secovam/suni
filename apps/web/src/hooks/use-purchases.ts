import type { AppRouterInputs } from "@suni/api/routers/index";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

type PurchaseInputs = AppRouterInputs["purchases"];

const SAVED_TOAST = {
  draft: "Borrador guardado",
  generated: "Orden generada",
};

const STEP_TOAST = {
  sent: "Compra marcada como enviada",
  confirmed: "Compra confirmada",
};

export function useListPurchases(input: PurchaseInputs["list"]) {
  return useQuery(
    orpc.purchases.list.queryOptions({
      input,
      placeholderData: keepPreviousData,
    })
  );
}

export function purchaseQueryOptions(id: string) {
  return orpc.purchases.get.queryOptions({ input: { id } });
}

export function useGetPurchase(id: string) {
  return useSuspenseQuery(purchaseQueryOptions(id));
}

export function useCreatePurchase() {
  return useMutation(
    orpc.purchases.create.mutationOptions({
      onSuccess: (_data, { status }) => toast.success(SAVED_TOAST[status]),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useUpdatePurchase() {
  return useMutation(
    orpc.purchases.update.mutationOptions({
      onSuccess: (_data, { status }) => toast.success(SAVED_TOAST[status]),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useSetPurchaseStatus() {
  return useMutation(
    orpc.purchases.setStatus.mutationOptions({
      onSuccess: (_data, { status }) => toast.success(STEP_TOAST[status]),
      onError: (error) => toast.error(error.message),
    })
  );
}

export function useCancelPurchase() {
  return useMutation(
    orpc.purchases.cancel.mutationOptions({
      onSuccess: () => toast.success("Compra cancelada"),
      onError: (error) => toast.error(error.message),
    })
  );
}
