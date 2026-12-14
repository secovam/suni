import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/branches")({
  staticData: { permissions: { branch: ["read"] } },
  component: Outlet,
});
