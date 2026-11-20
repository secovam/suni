const LG_CLASS = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
} as const;

type Columns = keyof typeof LG_CLASS;

// Desktop columns per item count, chosen so the last row is full or close to it.
const COLUMNS_BY_COUNT = new Map<number, Columns>([
  [1, 3],
  [2, 2],
  [3, 3],
  [4, 4],
  [5, 5],
  [6, 3],
  [9, 3],
  [10, 5],
]);

export function gridColumns(count: number) {
  const columns = COLUMNS_BY_COUNT.get(count) ?? 4;

  return { columns, className: LG_CLASS[columns] };
}
