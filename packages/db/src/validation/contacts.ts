import { z } from "zod";

import { ID_LENGTH } from "./ids";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(100, "Máximo 100 caracteres"),
  email: z.email("Correo no válido"),
  phone: z.string().regex(/^(?:\d{10})?$/u, "Debe tener 10 dígitos"),
  phoneExtension: z.string().regex(/^\d{0,10}$/u, "Solo dígitos"),
  position: z.string().trim().max(255, "Máximo 255 caracteres"),
});

export const createContactSchema = contactSchema.extend({
  customerId: z.string().length(ID_LENGTH, "El cliente es requerido"),
  branchId: z.string().length(ID_LENGTH, "La sucursal es requerida"),
});
