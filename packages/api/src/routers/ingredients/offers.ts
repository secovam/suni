import { activeOffers } from "../../util/status";

export const withActiveOffers = {
  offers: {
    where: activeOffers,
    columns: { id: true, price: true },
    with: { supplier: { columns: { id: true, name: true } } },
    orderBy: { createdAt: "asc", id: "asc" },
  },
} as const;
