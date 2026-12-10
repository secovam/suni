import { ORPCError } from "@orpc/server";

export function duplicateProductName() {
  return new ORPCError("CONFLICT", {
    message: "Ya existe un producto con ese nombre",
  });
}
