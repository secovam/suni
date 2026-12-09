const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

// Totals can pass Number's exact range, so whole pesos go through BigInt and
// the cents are copied from the decimal string.
export function formatMxn(amount: string) {
  const [pesos = "0", cents = "00"] = amount.split(".");

  return mxn
    .formatToParts(BigInt(pesos))
    .map((part) => (part.type === "fraction" ? cents : part.value))
    .join("");
}
