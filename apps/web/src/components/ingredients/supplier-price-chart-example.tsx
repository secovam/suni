import { useState } from "react";

import { PriceEvolutionChart } from "./price-evolution-chart";
import type {
  EvolutionFilters,
  EvolutionProduct,
  EvolutionProvider,
} from "./price-evolution-data";

const products: EvolutionProduct[] = [
  {
    id: "glicerina",
    label: "Glicerina (ejemplo)",
    unit: "kg",
    presentations: [{ id: "bolsa", label: "Bolsa · 5 kg", quantity: 5 }],
  },
  {
    id: "hipoclorito",
    label: "Hipoclorito (ejemplo)",
    unit: "L",
    presentations: [{ id: "garrafa", label: "Garrafa · 5 L", quantity: 5 }],
  },
];

const names = ["Agua Clara", "Bajío", "Centro", "Del Valle", "El Norte"];

const waves = [0, 3, 2, -1, 4, 5, 2, 6, 1, 4, 0, 2];

function exampleProviders(product: EvolutionProduct): EvolutionProvider[] {
  const today = new Date();

  return names.map((label, index) => {
    const id = `example-${index}`;
    const archived = product.unit === "L" && index === 4;

    const base = {
      id,
      label,
      shortLabel: label,
      archived,
      points: waves.map((change, month) => ({
        time: new Date(
          today.getFullYear(),
          today.getMonth() - 11 + month,
          1
        ).getTime(),
        price:
          (product.unit === "kg" ? 58 : 30) +
          index * 2 +
          change * (index % 2 ? -1 : 1),
      })),
    };

    const presentations: EvolutionProvider["presentations"] = {};

    for (const item of product.presentations) {
      presentations[item.id] = {
        ...base,
        id: `${id}/${item.id}`,
        points: base.points.map(({ time, price }) => ({
          time,
          price: price - ((index + 1) * 3) / item.quantity,
        })),
      };
    }

    return { id, label, archived, presentations };
  });
}

function ExampleProductChart({ product }: { product: EvolutionProduct }) {
  const [filters, setFilters] = useState<EvolutionFilters>({});

  return (
    <PriceEvolutionChart
      activeFilters={filters}
      onFiltersChange={setFilters}
      product={product}
      providers={exampleProviders(product)}
    />
  );
}

export function SupplierPriceChartExample() {
  return (
    <div className="flex flex-col gap-3">
      {products.map((product) => (
        <details key={product.id}>
          <summary className="mb-2 cursor-pointer text-sm">
            {product.label}
          </summary>
          <ExampleProductChart product={product} />
        </details>
      ))}
    </div>
  );
}
