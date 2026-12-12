// No drizzle imports: the web app imports this file into the browser bundle.
export const INGREDIENT_UNITS = ["g", "ml", "piece"] as const;

export const INGREDIENT_CATEGORIES = [
  "reagent",
  "essence",
  "colorant",
  "jug",
] as const;

export const INGREDIENT_CATEGORY_LABELS = {
  reagent: "Reactivos",
  essence: "Esencias",
  colorant: "Colorantes",
  jug: "Porrones",
} as const satisfies Record<(typeof INGREDIENT_CATEGORIES)[number], string>;

export type IngredientUnit = (typeof INGREDIENT_UNITS)[number];

export const DISPLAY_UNITS = {
  g: "kg",
  ml: "L",
  piece: "pieza",
} as const satisfies Record<(typeof INGREDIENT_UNITS)[number], string>;

export const INGREDIENT_UNIT_LABELS = {
  g: "Masa (kg)",
  ml: "Volumen (L)",
  piece: "Pieza",
} as const satisfies Record<(typeof INGREDIENT_UNITS)[number], string>;
