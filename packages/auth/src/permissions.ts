import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

export const statement = {
  ...defaultStatements,
  customer: ["read", "read:all", "create", "update", "archive"],
  branch: ["read", "read:all", "create", "update", "archive"],
  contact: ["read", "read:all", "create", "update", "archive"],
  ingredient: ["read", "create", "update", "archive"],
  supplier: ["read", "create", "update", "archive"],
  purchase: ["read", "create", "update", "cancel"],
} as const;

export const ac = createAccessControl(statement);

export const roles = {
  admin: ac.newRole({
    ...adminAc.statements,
    customer: ["read", "read:all", "create", "update", "archive"],
    branch: ["read", "read:all", "create", "update", "archive"],
    contact: ["read", "read:all", "create", "update", "archive"],
    ingredient: ["read", "create", "update", "archive"],
    supplier: ["read", "create", "update", "archive"],
    purchase: ["read", "create", "update", "cancel"],
  }),
  user: ac.newRole({
    customer: ["read", "create", "update", "archive"],
    branch: ["read", "create", "update", "archive"],
    contact: ["read", "create", "update", "archive"],
    ingredient: ["read"],
    supplier: ["read"],
  }),
} as const;

export type Role = keyof typeof roles;
