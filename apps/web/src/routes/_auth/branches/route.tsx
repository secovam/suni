import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/_auth/branches")({
  beforeLoad: ({ context }) => {
    if (
      !authClient.admin.checkRolePermission({
        role: context.role,
        permissions: { branch: ["read"] },
      })
    ) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: Outlet,
});
