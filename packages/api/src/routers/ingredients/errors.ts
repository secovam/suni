import { ORPCError } from "@orpc/server";

export function duplicateIngredientName() {
  return new ORPCError("CONFLICT", {
    message: "Ya existe un ingrediente con ese nombre",
  });
}
