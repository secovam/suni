import type { StatusFilter } from "@/components/shared/filters";

export interface BranchFilters {
  name: string;
  status: StatusFilter;
  customerId: string;
}

export const DEFAULT_BRANCH_FILTERS: BranchFilters = {
  name: "",
  status: "active",
  customerId: "all",
};

export interface ContactFilters {
  name: string;
  status: StatusFilter;
}

export const DEFAULT_CONTACT_FILTERS: ContactFilters = {
  name: "",
  status: "active",
};
