import type { AppRouterInputs } from "@suni/api/routers/index";
import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/utils/orpc";

export function useListIngredientSuppliers(
  params: AppRouterInputs["ingredientSuppliers"]["list"]
) {
  return useQuery(
    orpc.ingredientSuppliers.list.queryOptions({ input: params })
  );
}
