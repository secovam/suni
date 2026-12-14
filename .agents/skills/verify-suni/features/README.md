# Suni verification map

This directory is the maintained source for verifying what Suni users see. Read this index, then use the matching feature file as the recipe.

## Baseline preconditions

- `$V up` printed `ready:` and `$V doctor` reports only `ok` lines. `V` is `.agents/skills/verify-suni/scripts/verify-suni.sh`, run from the repo root.
- The dev database is shared and already holds data. Name every record you create `Verify Suni <run id>` (`cat /tmp/verify-suni/state/run_id`) so it is unique and easy to find.
- The seeded user has the `sysadmin` role (full access). Testing scoped or restricted roles (`admin`, `sales_manager`, `salesperson`) needs a user created through [Users](./users.md).

## Driving conventions

- Run every browser action through `$V ab`, which pins the `verify-suni` session.
- Use roles, labels and visible text. Buttons rendered as links (`Nuevo Cliente`, `Nuevo proveedor`, `Editar`, `Cancelar`) expose `role=button`, not `link`.
- `find label` matches the label text without the required-field `*`. Snapshots show the accessible name with it (`textbox "RFC *"`).
- The sidebar sections `Administración` and `Ventas` are toggles. A section opens when you enter one of its pages and stays open after you leave, so clicking an open section closes it. Check `expanded` in `snapshot -i` before clicking, or start from `/dashboard`, whose module cards are links named `<label> <section>` (`Clientes Ventas`, `Proveedores Administración`).
- After a page-changing action, wait for text or a URL. Never sleep.
- After a toast or a dialog, run `$V settle` before the next click. A closing overlay or a toast paused under the pointer otherwise catches it.
- While a dialog is open the page behind it is inert, so `find role button --name` hits the dialog's button even when the trigger has the same name (`Archivar`, `Cancelar orden`).
- `find label <x> fill ""` leaves the field unchanged. Fill a valid value instead of clearing.
- Undo every mutation through the UI's reverse action. Never delete evidence.

## Proof and skip reporting

- For each step, capture the action and the resulting state with `$V shot <feature> <step>`.
- Confirm each mutation with a second view: the list or detail page, and `$V sql` for the row.
- Record the feature file and entry point used next to every artifact path.
- If a path cannot be reached, report the command you tried and the precondition that was missing. Do not report a skipped entry point as verified through another path.

## Feature entry contract

Each feature file has an H1, one paragraph about user-visible behavior, then exactly these H2s in order: `Sub-features`, `How to get to it (user POV)`, `Driving it with agent-browser` (starting with `Preconditions:`), and `Gotchas`.

## Features

- [Sign in](./sign-in.md) covers the magic link request, the email in Mailpit, the session redirect, and the error page for used, expired and suspended links.
- [Customers](./customers.md) covers the list with search and status tabs, creating with the postal code lookup, the detail page, editing, archiving and unarchiving, and seller scoping.
- [Branches and contacts](./branches-contacts.md) covers creating branches and contacts under a customer, their list pages, the contact picker, and the archive cascade from the customer.
- [Suppliers](./suppliers.md) covers the supplier directory (`sysadmin` and `admin`), create, edit and archive, the `Catálogo de productos` and `Órdenes de compra` tabs, and redirect for roles without `supplier:read`.
- [Ingredients](./ingredients.md) covers the ingredient catalog (`sysadmin` and `admin`), its presentations and supplier offers, the unit lock, archiving, and redirect for roles without `ingredient:read`.
- [Purchases](./purchases.md) covers `Órdenes de compra` (`sysadmin` and `admin`): drafts, generated orders per supplier, sending, confirming, cancelling one order or the whole purchase, list filters, and redirect for roles without `purchase:read`.
- [Users](./users.md) covers the `sysadmin`-only user list, the create and edit dialogs, suspending and reactivating, impersonation, and scoped role sessions.
