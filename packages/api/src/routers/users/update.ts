import { ORPCError } from "@orpc/server";
import { APIError } from "@suni/auth";
import { userSchema } from "@suni/db/validation/users";
import { z } from "zod";

import { protectedProcedure } from "../../index";
import { toORPCError } from "./errors";

export const update = protectedProcedure
  .meta({ permissions: { user: ["update"] } })
  .route({ method: "PATCH", path: "/{id}" })
  .input(userSchema.extend({ id: z.string() }))
  .handler(async ({ input, context }) => {
    const { id, ...data } = input;

    if (id === context.session.user.id && data.role !== "sysadmin") {
      throw new ORPCError("FORBIDDEN", {
        message: "No puedes quitarte el rol de administrador del sistema",
      });
    }

    try {
      return await context.auth.api.adminUpdateUser({
        body: { userId: id, data },
        headers: context.headers,
      });
    } catch (error) {
      if (error instanceof APIError) {
        throw toORPCError(error);
      }

      throw error;
    }
  });
