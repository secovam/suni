import { z } from "zod";

export const USER_ROLES = [
  "sysadmin",
  "admin",
  "sales_manager",
  "salesperson",
] as const;

// Shared by the web form and the API, so it must stay free of drizzle imports.
export const userSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre")
    .min(5, "Mínimo 5 caracteres")
    .max(100, "Máximo 100 caracteres"),
  email: z
    .string()
    .trim()
    .min(1, "Ingresa el correo")
    .max(254, "Máximo 254 caracteres")
    .pipe(z.email("Correo no válido").toLowerCase()),
  role: z.enum(USER_ROLES, { message: "Selecciona un rol" }),
});
