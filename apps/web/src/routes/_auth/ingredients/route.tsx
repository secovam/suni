import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/ingredients")({
  staticData: { permissions: { ingredient: ["read"] } },
  component: Outlet,
});
