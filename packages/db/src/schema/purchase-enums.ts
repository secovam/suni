// No drizzle imports: the web app imports this file into the browser bundle.
export const PURCHASE_STATUSES = [
  "draft",
  "generated",
  "sent",
  "confirmed",
  "cancelled",
] as const;

export type PurchaseStatus = (typeof PURCHASE_STATUSES)[number];

export const PURCHASE_STATUS_LABELS = {
  draft: "Borrador",
  generated: "Generada",
  sent: "Enviada",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
} as const satisfies Record<PurchaseStatus, string>;
