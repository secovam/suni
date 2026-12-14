import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/purchases")({
  staticData: { permissions: { purchase: ["read"] } },
  component: Outlet,
});
