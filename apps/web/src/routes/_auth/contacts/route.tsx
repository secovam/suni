import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/contacts")({
  staticData: { permissions: { contact: ["read"] } },
  component: Outlet,
});
