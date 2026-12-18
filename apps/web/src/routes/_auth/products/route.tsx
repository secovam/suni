import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/products")({
  staticData: { permissions: { product: ["read"] } },
  component: Outlet,
});
