import "varlock/auto-load";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { ENV } from "../env";
import { relations } from "../relations";
import { createAdminUser } from "./admin-user";
import { seedIngredients } from "./ingredients";

export async function runSeed() {
  const pool = new Pool({ connectionString: ENV.DATABASE_URL });
  const db = drizzle({ client: pool, relations });

  try {
    console.log("🌱 Iniciando seeds de base de datos...");
    console.log(`👤 Procesando usuario administrador: ${ENV.ADMIN_EMAIL}`);

    await createAdminUser(db);

    const { total, changed } = await seedIngredients(db);

    console.log(
      `Ingredientes insertados o actualizados: ${changed} de ${total}.`
    );

    console.log("✅ Seeds de base de datos completados exitosamente.");
  } catch (error) {
    console.error(
      "❌ Falló la ejecución de los seeds de base de datos:",
      error
    );

    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runSeed();
