const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

// Totals can pass Number's exact range, so whole pesos go through BigInt and
// the cents are copied from the decimal string.
export function formatMxn(amount: string) {
  const negative = amount.startsWith("-");

  const [rawPesos = "0", rawCents = ""] = (
    negative ? amount.slice(1) : amount
  ).split(".");

  const whole = BigInt(rawPesos || "0");
  const cents = rawCents.padEnd(2, "0").slice(0, 2);

  const formatted = mxn
    .formatToParts(whole)
    .map((part) => (part.type === "fraction" ? cents : part.value))
    .join("");

  return negative && (whole > 0n || cents !== "00")
    ? `-${formatted}`
    : formatted;
}
