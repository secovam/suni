import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@suni/ui/components/breadcrumb";
import type { LinkProps } from "@tanstack/react-router";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Fragment } from "react";

import { NAV_ENTRIES, isSection } from "@/components/nav-items";

const SEGMENT_LABELS = {
  dashboard: "Inicio",
  users: "Usuarios",
  new: "Nuevo",
  edit: "Editar",
  customers: "Clientes",
  branches: "Sucursales",
  contacts: "Contactos",
  suppliers: "Proveedores",
  ingredients: "Catálogo de ingredientes",
  products: "Catálogo de productos",
  purchases: "Órdenes de compra",
} satisfies Record<string, string>;

const SECTION_BY_PATH = new Map<string, string>();

for (const entry of NAV_ENTRIES) {
  if (isSection(entry)) {
    for (const item of entry.items) {
      SECTION_BY_PATH.set(item.to, entry.label);
    }
  }
}

// Nested static segments that name a page; others (like a purchase's orders) have no route of their own.
const NESTED_SEGMENTS = new Set<string>(["new", "edit"]);

function isKnownSegment(
  segment: string
): segment is keyof typeof SEGMENT_LABELS {
  return Object.hasOwn(SEGMENT_LABELS, segment);
}

function staticLabel(segment: string, index: number) {
  const named =
    index === 0 ? segment !== "dashboard" : NESTED_SEGMENTS.has(segment);

  return named && isKnownSegment(segment) ? SEGMENT_LABELS[segment] : undefined;
}

function withoutTrailingSlash(path: string) {
  return path.replace(/\/$/u, "");
}

interface Crumb {
  // A section like "Ventas" groups pages in the sidebar but has no page itself.
  path?: LinkProps["to"];
  label: string;
  params?: Record<string, string>;
  current?: boolean;
}

/**
 * A `$param` segment shows up only when the route at that path returns a
 * `breadcrumbLabel` from its loader; `labels` maps those paths to their labels.
 */
function getCrumbs(
  template: string,
  params: Record<string, string>,
  routes: { fullPath: NonNullable<LinkProps["to"]> }[],
  labels: ReadonlyMap<string, string>
): Crumb[] {
  const segments = template.split("/").filter(Boolean);

  const crumbs: Crumb[] = [
    {
      path: "/dashboard",
      label: SEGMENT_LABELS.dashboard,
      current: withoutTrailingSlash(template) === "/dashboard",
    },
  ];

  const section = SECTION_BY_PATH.get(`/${segments[0]}`);

  if (section) {
    crumbs.push({ label: section });
  }

  for (const [index, segment] of segments.entries()) {
    const prefix = `/${segments.slice(0, index + 1).join("/")}`;

    const label = segment.startsWith("$")
      ? labels.get(prefix)
      : staticLabel(segment, index);

    if (label) {
      crumbs.push({
        path: routes.find(
          ({ fullPath }) => withoutTrailingSlash(fullPath) === prefix
        )?.fullPath,
        label,
        params,
        current: prefix === withoutTrailingSlash(template),
      });
    }
  }

  return crumbs;
}

function CrumbLabel({
  crumb,
  isCurrent,
}: {
  crumb: Crumb;
  isCurrent: boolean;
}) {
  if (isCurrent) {
    return <BreadcrumbPage>{crumb.label}</BreadcrumbPage>;
  }

  if (!crumb.path) {
    return <span>{crumb.label}</span>;
  }

  return (
    <BreadcrumbLink render={<Link params={crumb.params} to={crumb.path} />}>
      {crumb.label}
    </BreadcrumbLink>
  );
}

export function DynamicBreadcrumb() {
  const router = useRouter();
  const matches = useRouterState({ select: (state) => state.matches });
  const current = matches.at(-1);

  const labels = new Map(
    matches.flatMap(({ fullPath, loaderData }) =>
      loaderData && "breadcrumbLabel" in loaderData
        ? [
            [
              withoutTrailingSlash(fullPath),
              loaderData.breadcrumbLabel,
            ] as const,
          ]
        : []
    )
  );

  const crumbs = getCrumbs(
    current?.fullPath ?? "",
    current?.params ?? {},
    Object.values(router.routesByPath),
    labels
  );

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => (
          <Fragment key={`${crumb.path ?? ""}:${crumb.label}`}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              <CrumbLabel crumb={crumb} isCurrent={crumb.current === true} />
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
