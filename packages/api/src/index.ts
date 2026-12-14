import { ORPCError, os } from "@orpc/server";
import type { statement } from "@suni/auth/permissions";

import type { Context } from "./context";

type Permissions = {
  [K in keyof typeof statement]?: (typeof statement)[K][number][];
};

export const o = os
  .$context<Context>()
  .$meta<{ permissions?: Permissions }>({})
  .errors({
    FORBIDDEN: { message: "No tienes permiso para esta acción" },
    NOT_FOUND: { message: "El registro no existe" },
  });

export const publicProcedure = o;

const requireAuth = o.middleware(
  async ({ context, errors, next, procedure }) => {
    if (!context.session?.user) {
      throw new ORPCError("UNAUTHORIZED", {
        message: "Inicia sesión para continuar",
      });
    }

    const { permissions } = procedure["~orpc"].meta;

    if (permissions) {
      const { success } = await context.auth.api.userHasPermission({
        body: {
          userId: context.session.user.id,
          permissions,
        },
      });

      if (!success) {
        throw errors.FORBIDDEN();
      }
    }

    return next({
      context: {
        session: context.session,
      },
    });
  }
);

export const protectedProcedure = publicProcedure.use(requireAuth);
