import type { ReactNode } from "react";

import type { ContactFilters } from "@/components/customers/filters";
import { FilterBar } from "@/components/shared/filter-bar";

interface ContactsFiltersProps {
  action?: ReactNode;
  /** The status control, when the page has no status tabs. */
  children?: ReactNode;
  filters: ContactFilters;
  onFiltersChange: (filters: ContactFilters) => void;
}

export function ContactsFilters({
  filters,
  onFiltersChange,
  action,
  children,
}: ContactsFiltersProps) {
  return (
    <FilterBar
      action={action}
      onSearchChange={(name) => onFiltersChange({ ...filters, name })}
      search={filters.name}
      searchLabel="Buscar contacto"
    >
      {children}
    </FilterBar>
  );
}
