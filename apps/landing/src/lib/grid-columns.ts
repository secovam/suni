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

function fillsRows(sizes: number[], columns: number): boolean {
  let used = 0;

  for (const size of sizes) {
    used += size;

    if (used > columns) {
      return false;
    }

    if (used === columns) {
      used = 0;
    }
  }

  return used === 0;
}

// Desktop columns for groups placed in order, each spanning its own items: the fewest (3 to 5) whose rows the
// groups fill exactly, else the columns that fit the largest group.
export function groupColumns(sizes: number[]) {
  const columns =
    ([3, 4, 5] as const).find((candidate) => fillsRows(sizes, candidate)) ??
    gridColumns(Math.max(...sizes)).columns;

  return { columns, className: LG_CLASS[columns] };
}
