import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/suppliers")({
  staticData: { permissions: { supplier: ["read"] } },
  component: Outlet,
});
