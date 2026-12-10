import type { LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  Contact,
  ContactRound,
  DollarSign,
  FlaskConical,
  Home,
  Package,
  Truck,
  Users,
} from "lucide-react";

import type { authClient } from "@/lib/auth-client";

export interface NavLink {
  to: NonNullable<LinkProps["to"]>;
  label: string;
  icon: LucideIcon;
  permissions?: Parameters<
    typeof authClient.admin.checkRolePermission
  >[0]["permissions"];
}

export interface NavSection {
  label: string;
  icon: LucideIcon;
  items: NavLink[];
}

type NavEntry = NavLink | NavSection;

export const HOME_LINK: NavLink = {
  to: "/dashboard",
  label: "Inicio",
  icon: Home,
};

/** The modules, listed below Inicio in the sidebar in alphabetical order. */
export const NAV_ENTRIES: NavEntry[] = [
  {
    label: "Administración",
    icon: BriefcaseBusiness,
    items: [
      {
        to: "/products",
        label: "Catálogo de productos",
        icon: Package,
        permissions: { product: ["read"] },
      },
      {
        to: "/ingredients",
        label: "Ingredientes",
        icon: FlaskConical,
        permissions: { ingredient: ["read"] },
      },
      {
        to: "/purchases",
        label: "Órdenes de compra",
        icon: ClipboardList,
        permissions: { purchase: ["read"] },
      },
      {
        to: "/suppliers",
        label: "Proveedores",
        icon: Truck,
        permissions: { supplier: ["read"] },
      },
    ],
  },
  {
    to: "/users",
    label: "Usuarios",
    icon: Users,
    permissions: { user: ["list"] },
  },
  {
    label: "Ventas",
    icon: DollarSign,
    items: [
      {
        to: "/customers",
        label: "Clientes",
        icon: ContactRound,
        permissions: { customer: ["read"] },
      },
      {
        to: "/contacts",
        label: "Contactos",
        icon: Contact,
        permissions: { contact: ["read"] },
      },
      {
        to: "/branches",
        label: "Sucursales",
        icon: Building2,
        permissions: { branch: ["read"] },
      },
    ],
  },
];

export function isSection(entry: NavEntry): entry is NavSection {
  return "items" in entry;
}
