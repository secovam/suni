import { createId } from "@paralleldrive/cuid2";
import { sql } from "drizzle-orm";

import { ENV } from "../env";
import { createDb } from "../index";
import { ingredient } from "../schema/ingredients";
import { ingredientSchema } from "../validation/ingredients";

const INVENTORY = [
  {
    category: "reagent",
    unit: "g",
    names: [
      "A.D. Silicon",
      "Ácido Clorhídrico (HCL)",
      "Ácido Dodecil Bencen Sulfónico ADBS (C18H30SO3)",
      "Ácido etilendiaminotetraacético EDTA (C10H16N2O8)",
      "Ácido Fosfórico Transparente (H3PO4)",
      "Ácido Hítrico",
      "Ácido Oleico (C18H34O2)",
      "Ácido Oxálico (H2C2O4)",
      "Ácido Sulfúrico (H2SO4)",
      "Ácidos Fosfórico ámbar (H3PO4)",
      "Alcohol Etílico Industrial (C2H5OH)",
      "Alquil Benceno lineal (C18H29NaO3S)",
      "Amida de Coco (CH3(CH2)nC(=O)N(CH2CH2OH)2)",
      "Amoniaco (NH3)",
      "Arina",
      "Benzoato de Sodio",
      "Bifluoruro de Amonio (NH4HF2)",
      "Butil (C4H9)",
      "Carbonato de Sodio (Na2CO3)",
      "Carbopol (C3H4O2)",
      "Cloruro de Benzalconio (C6H5CH2N(CH3)2RCl)",
      "Cloruro de Sodio (NaCl) Sal",
      "DEHY QUART AU 46 (Suavizante de telas)",
      "Desincrustante",
      "Dietanolamina (C4H11NO2)",
      "Dietilenglicol (C4H10O3)",
      "Dodecil",
      "Emulsión de Silicón",
      "EDTA (C10H16N2O8)",
      "Etanol amina (C2H7NO)",
      "Etilenglicol (C2H6O2)",
      "Etoxifenol (C8H10O2)",
      "Formaldehído (CH2O)",
      "Fosfato de Sodio (H3PO4)",
      "Glicerina (C3H8O3)",
      "Gluconato de Sodio (C6H11NaO7)",
      "Hidróxido de Sodio (NaOH) Sosa Líquido",
      "Hidróxido de Sodio (NaOH) Sosa",
      "Hipoclorito de Sodio (NaClO) Sólido",
      "Lauril Éter Sulfato de Sodio (CH3(CH2)10CH2(OCH2CH2)nOSO3Na)",
      "Metasilicato",
      "Molibdato de Sodio (Na2MoO4)",
      "Nitrato de Sodio (NaNO3)",
      "Nonil Fenol Etoxilado de 10 Moles (C15H24O)",
      "Peróxido de Hidrógeno (H2O2)",
      "Petróleo",
      "Polietilenglicol PEG (C2nH4n+2On+1)",
      "Propilen (C3H8O2)",
      "Queroseno",
      "Silicato de Sodio",
      "Sulfato de Cobre (CuSO4)",
      "Sulfato de Sodio (Na2SO4)",
      "Terpenos (C20H32)",
      "Triclosán (C12H7Cl3O2)",
      "Trietanolamina TEA (C6H15NO3)",
      "Tripolifosfato",
      "Urea (CH4N2O)",
    ],
  },
  {
    category: "essence",
    unit: "g",
    names: [
      "Aceite de Pino",
      "Aroma Cítrico",
      "Aroma Coco",
      "Bebé Nene",
      "Canela",
      "Chicle",
      "Lavanda",
      "Lima Limón",
      "Más Color",
      "Menta",
      "Suavidad de Algodón",
      "Talco",
      "Verde Rosita",
    ],
  },
  {
    category: "colorant",
    unit: "g",
    names: [
      "Amarillo",
      "Azul Cielo",
      "Azul N1",
      "Café",
      "Naranja",
      "Rojo",
      "Rojo Cobre",
      "Verde",
      "Verde limón",
    ],
  },
  {
    category: "jug",
    unit: "piece",
    names: [
      "Porrones Bcos. de 5 Lts.",
      "Porrones Bcos. de 10 Lts.",
      "Porrones Bcos. de 20 Lts.",
      "Porrones Bcos. de 50 Lts.",
      "Porrones Azul. de 50 Lts.",
      "Porrones Azul. de 20 Lts.",
      "Porrones Ama. de 20 Lts.",
      "Porrones 1 Kg.",
    ],
  },
  {
    category: "reagent",
    unit: "ml",
    names: ["Hipoclorito de Sodio (NaClO) Líquido"],
  },
] as const;

export async function seedIngredients() {
  const db = createDb({ DATABASE_URL: ENV.DATABASE_URL });

  const admin = await db.query.user.findFirst({
    columns: { id: true },
    where: { email: ENV.ADMIN_EMAIL.toLowerCase().trim(), role: "admin" },
  });

  if (!admin) {
    throw new Error(
      "No se encontró el administrador para la seed de ingredientes"
    );
  }

  const rows = INVENTORY.flatMap(({ category, unit, names }) =>
    names.map((name) => ingredientSchema.parse({ category, unit, name }))
  );

  const values = rows.map(
    ({ category, name, unit }) =>
      sql`(${createId()}, ${name}, ${category}, ${unit}, ${admin.id})`
  );

  // Drizzle's upsert target does not accept the lower(name) index expression.
  const changed = await db.execute(sql`
    insert into ${ingredient} (id, name, category, unit, modified_by)
    values ${sql.join(values, sql`, `)}
    on conflict (lower(name)) do update
      set category = excluded.category,
          modified_by = excluded.modified_by,
          updated_at = now()
    where ${ingredient.category} is distinct from excluded.category
    returning id
  `);

  return { total: rows.length, changed: changed.rows.length };
}
