import { ORPCError, os } from "@orpc/server";
import { roles } from "@suni/auth/permissions";
import type { Role, statement } from "@suni/auth/permissions";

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

const requireAuth = o.middleware(({ context, errors, next, procedure }) => {
  if (!context.session?.user) {
    throw new ORPCError("UNAUTHORIZED", {
      message: "Inicia sesión para continuar",
    });
  }

  // SAFETY: Checked membership in `roles` before narrowing to `Role`.
  const role: Role =
    context.session.user.role && context.session.user.role in roles
      ? (context.session.user.role as Role)
      : "salesperson";

  // `getSession` already loaded the user's current role from PostgreSQL (no cookieCache).
  function can(permissions: Permissions) {
    return roles[role].authorize(permissions).success;
  }

  const { permissions } = procedure["~orpc"].meta;

  if (permissions && !can(permissions)) {
    throw errors.FORBIDDEN();
  }

  return next({
    context: {
      session: context.session,
      role,
      can,
    },
  });
});

export const protectedProcedure = publicProcedure.use(requireAuth);
