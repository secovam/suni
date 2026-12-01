// No drizzle imports: the web app imports this file into the browser bundle.
export const INGREDIENT_UNITS = ["g", "ml"] as const;

// The database stores base units; users work in the unit 1000 times larger.
export const DISPLAY_UNITS = {
  g: "kg",
  ml: "L",
} as const satisfies Record<(typeof INGREDIENT_UNITS)[number], string>;

export const INGREDIENT_UNIT_LABELS = {
  g: "Masa (kg)",
  ml: "Volumen (L)",
} as const satisfies Record<(typeof INGREDIENT_UNITS)[number], string>;
