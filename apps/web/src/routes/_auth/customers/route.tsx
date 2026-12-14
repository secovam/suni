import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/customers")({
  staticData: { permissions: { customer: ["read"] } },
  component: Outlet,
});
