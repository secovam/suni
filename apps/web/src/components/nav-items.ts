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

export interface NavLink {
  to: NonNullable<LinkProps["to"]>;
  label: string;
  icon: LucideIcon;
  adminOnly?: true;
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
        to: "/ingredients",
        label: "Ingredientes",
        icon: FlaskConical,
      },
      {
        to: "/products",
        label: "Catálogo de productos",
        icon: Package,
        adminOnly: true,
      },
      {
        to: "/purchases",
        label: "Órdenes de compra",
        icon: ClipboardList,
        adminOnly: true,
      },
      { to: "/suppliers", label: "Proveedores", icon: Truck },
    ],
  },
  { to: "/users", label: "Usuarios", icon: Users, adminOnly: true },
  {
    label: "Ventas",
    icon: DollarSign,
    items: [
      { to: "/customers", label: "Clientes", icon: ContactRound },
      { to: "/contacts", label: "Contactos", icon: Contact },
      { to: "/branches", label: "Sucursales", icon: Building2 },
    ],
  },
];

export function isSection(entry: NavEntry): entry is NavSection {
  return "items" in entry;
}
