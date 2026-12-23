import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/utils/orpc";

export function useIngredientPriceHistory(id: string) {
  return useQuery(
    orpc.ingredients.priceHistory.queryOptions({ input: { id } })
  );
}
