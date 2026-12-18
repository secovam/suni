import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

export const statement = {
  ...defaultStatements,
  customer: ["read", "read:all", "create", "update", "archive"],
  branch: ["read", "read:all", "create", "update", "archive"],
  contact: ["read", "read:all", "create", "update", "archive"],
  ingredient: ["read", "create", "update", "archive"],
  product: ["read", "create", "update", "archive"],
  supplier: ["read", "create", "update", "archive"],
  purchase: ["read", "create", "update", "cancel"],
} as const;

export const ac = createAccessControl(statement);

export const roles = {
  sysadmin: ac.newRole({
    ...adminAc.statements,
    customer: ["read", "read:all", "create", "update", "archive"],
    branch: ["read", "read:all", "create", "update", "archive"],
    contact: ["read", "read:all", "create", "update", "archive"],
    ingredient: ["read", "create", "update", "archive"],
    product: ["read", "create", "update", "archive"],
    supplier: ["read", "create", "update", "archive"],
    purchase: ["read", "create", "update", "cancel"],
  }),
  admin: ac.newRole({
    ingredient: ["read", "create", "update", "archive"],
    product: ["read", "create", "update", "archive"],
    supplier: ["read", "create", "update", "archive"],
    purchase: ["read", "create", "update", "cancel"],
  }),
  sales_manager: ac.newRole({
    customer: ["read", "read:all", "create", "update", "archive"],
    branch: ["read", "read:all", "create", "update", "archive"],
    contact: ["read", "read:all", "create", "update", "archive"],
  }),
  salesperson: ac.newRole({
    customer: ["read", "create", "update", "archive"],
    branch: ["read", "create", "update", "archive"],
    contact: ["read", "create", "update", "archive"],
  }),
} as const;

export type Role = keyof typeof roles;
