import type { AppRouterOutputs } from "@suni/api/routers/index";

type History = AppRouterOutputs["ingredients"]["priceHistory"];

type Entry = History["entries"][number];

export const historyMoney = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

const axisMoney = [historyMoney];

for (let digits = 3; digits <= 12; digits += 1) {
  axisMoney.push(
    new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 2,
      maximumFractionDigits: digits,
    })
  );
}

export function priceChartAxis(values: Iterable<number | null>) {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;

  for (const value of values) {
    if (value !== null && Number.isFinite(value)) {
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }

  if (!Number.isFinite(min)) {
    return { ticks: [], lower: 0, upper: 1, money: historyMoney };
  }

  const spread = max - min;
  const padding = spread > 0 ? spread * 0.12 : (max || 0.01) * 0.08;
  const lower = min - Math.min(padding, min / 2);
  const upper = max + padding;
  const roughStep = (upper - lower) / 5;
  const exponent = Math.floor(Math.log10(roughStep));
  const magnitude = 10 ** exponent;

  const factor =
    [10, 5, 2.5, 2, 1].find(
      (candidate) => candidate * magnitude <= roughStep
    ) ?? 1;

  const step = factor * magnitude;
  const first = Math.ceil(lower / step);
  const last = Math.floor(upper / step);
  const centered = Math.floor((first + last - 4) / 2);
  const digits = Math.min(12, Math.max(2, -exponent + Number(factor === 2.5)));

  return {
    ticks: Array.from({ length: 5 }, (_, index) => (centered + index) * step),
    lower,
    upper,
    money: axisMoney[digits - 2] ?? historyMoney,
  };
}

export const historyPercent = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
  style: "percent",
});

export const chartTickDate = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
  year: "2-digit",
});

export function presentationPricePerUnit(entry: Entry) {
  if (entry.price === null || entry.content === null) {
    return null;
  }

  return Number(entry.price) / Number(entry.content);
}

export function groupPriceHistory(entries: History["entries"]) {
  const groups = new Map<
    string,
    {
      id: string;
      archived: boolean;
      entries: [Entry, ...Entry[]];
    }
  >();

  for (const entry of entries) {
    const id = `${entry.offerId ?? ""}/${entry.presentationId}`;
    const group = groups.get(id);

    if (group) {
      group.entries.push(entry);
      continue;
    }

    const archived =
      entry.supplierArchived ||
      entry.offerArchived ||
      entry.presentationArchived;

    groups.set(id, {
      id,
      archived: Boolean(archived),
      entries: [entry],
    });
  }

  return groups.values();
}
