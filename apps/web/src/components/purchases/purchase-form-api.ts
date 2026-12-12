import type { AppRouterInputs } from "@suni/api/routers/index";
import { purchaseSaveSchema } from "@suni/db/validation/purchase-orders";
import { revalidateLogic } from "@tanstack/react-form";

import { useAppForm } from "@/components/form/use-app-form";

export type PurchaseInput = AppRouterInputs["purchases"]["create"];

export type PurchaseItem = PurchaseInput["items"][number];

export type SaveStatus = PurchaseInput["status"];

export function usePurchaseFormApi(
  defaultValues: PurchaseInput,
  onSubmit: (value: PurchaseInput) => void
) {
  return useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: purchaseSaveSchema },
    onSubmitMeta: { status: defaultValues.status },
    onSubmit: ({ value, meta }) => onSubmit({ ...value, status: meta.status }),
  });
}

export type PurchaseFormApi = ReturnType<typeof usePurchaseFormApi>;
