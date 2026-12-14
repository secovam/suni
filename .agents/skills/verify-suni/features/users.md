# Users

User management (`Usuarios`) is `sysadmin`-only, on the API and in the web app. A `sysadmin` lists users, searches them by name or email, creates a user with a role (`Administrador del sistema`, `Administrador`, `Gerente de ventas` or `Vendedor`) in a dialog, edits them in the same dialog, suspends or reactivates them, and can impersonate any non-`sysadmin` user. A new user signs in with the magic link from [Sign in](./sign-in.md).

## Sub-features

- `users-list` shows a table with the columns `Usuario`, `Correo`, `Rol` and `Estado`, plus `Cargando...`, `No se pudieron cargar los usuarios.`, `No se encontraron resultados.` and a pager (`Anterior`, `Siguiente`).
- `users-search` filters by name or email.
- `users-create` creates a user with name, email and role in the `Nuevo usuario` dialog.
- `users-edit` changes name, email or role in the `Editar usuario` dialog opened from a row's `Editar` button.
- `users-status` suspends (`Suspender`) or reactivates (`Activar`) a user after a dialog. A `sysadmin` cannot change their own status.
- `users-impersonate` signs the `sysadmin` in as a non-`sysadmin` user (`Suplantar`) until they click `Volver a mi cuenta`.
- `users-scoped-roles` covers what non-`sysadmin` roles (`salesperson`, `sales_manager`, `admin`) see.

## How to get to it (user POV)

- Top-level sidebar link `Usuarios` (`sysadmin` only), between the `Administración` and `Ventas` sections, goes to `/users`. The dashboard also has a `Usuarios` module card.
- The button `Nuevo usuario` opens a dialog on `/users`. There is no `/users/new` or `/users/<id>/edit` page; for a `sysadmin` they render `Not Found`.
- Each row has the icon buttons `Editar` (opens the `Editar usuario` dialog), `Suplantar`, and `Suspender` or `Activar`.

## Driving it with agent-browser

Preconditions:

- Signed in as the `sysadmin` with `$V login`.
- `E="verify-$(cat /tmp/verify-suni/state/run_id)@suni.localhost"` matches no user.

- **Open list.** Run `$V ab find role link click --name "Usuarios"` and `$V ab wait --text "Administra los usuarios del sistema"`. The signed-in `sysadmin`'s row is marked `Tú`. Its status button is disabled and named `No puedes cambiar tu propio estado`, and its impersonate button is disabled and named `No puedes suplantarte a ti mismo`. Run `$V shot users list`.
- **Create.** Run `$V ab find role button click --name "Nuevo usuario"` and `$V ab wait --text "Registra a un integrante del equipo y define su nivel de acceso."`. Submitting empty shows `Ingresa el nombre` and `Ingresa el correo`. Run `$V ab find label "Nombre completo" fill "Verify Suni"` and `$V ab find label "Correo electrónico" fill "$E"`. The role defaults to `Vendedor` (`salesperson`); pick another role by clicking its radio card (`Administrador del sistema`, `Administrador`, `Gerente de ventas` or `Vendedor`) when needed. A name under 5 characters shows `El nombre debe tener al menos 5 caracteres`, and an existing email shows the toast `Un usuario con ese correo ya existe`. Run `$V shot users create-filled`, then `$V ab find role button click --name "Crear usuario"` and `$V ab wait --text "Usuario creado"`. The toast description says `Se creó el usuario de Verify Suni con éxito.`, the dialog closes, and the URL stays `/users`. Run `$V settle`.
- **Stored row.** `$V sql "select name, role, banned from \"user\" where email = '$E'"` returns `Verify Suni | salesperson | f`.
- **Search.** Run `$V ab find role textbox fill "$E" --name "Buscar por nombre o correo..."` and `$V ab wait --fn "document.querySelectorAll('tbody tr').length === 1"`. The one row shows `$E`, `Vendedor` and `Activo`. Run `$V shot users created`.
- **Suspend.** Run `$V ab find role button click --name "Suspender"` and `$V ab wait --text "¿Quieres suspender el usuario de Verify Suni?"`. The dialog names `$E`. Run `$V shot users suspend-dialog`, then `$V ab find role button click --name "Suspender"` again to confirm. The toast `Usuario suspendido` appears, the row shows `Suspendido` and an `Activar` button, and `banned` becomes `t`. Run `$V shot users suspended`, then `$V settle`. This is the moment to drive the suspended path of [Sign in](./sign-in.md).
- **Reactivate.** Run `$V ab find role button click --name "Activar"`, `$V ab wait --text "¿Quieres activar el usuario de Verify Suni?"` and `$V ab find role button click --name "Activar"`. The toast `Usuario activado` appears, the row shows `Activo`, and `banned` returns to `f`. Run `$V shot users reactivated`, then `$V settle`.
- **Edit.** Run `$V ab find role button click --name "Editar"` and `$V ab wait --text "Actualiza el nombre, correo o permisos de Verify Suni."`. The dialog heading is `Editar usuario` and the form is prefilled. Run `$V ab find label "Nombre completo" fill "Verify Suni Editado"` and `$V ab find role button click --name "Guardar cambios"`. The toast `Usuario actualizado` appears with description `Se actualizó el usuario de Verify Suni Editado con éxito.`, the dialog closes on `/users`, and the stored `name` is `Verify Suni Editado`. Run `$V settle`.
- **Impersonate.** Search `$E` again, then run `$V ab find role button click --name "Suplantar"` and `$V ab wait --text "Estás viendo la aplicación como"`. The page reloads on `/dashboard` as `$E` (`salesperson`), with only `Ventas` (`Clientes`, `Sucursales`, `Contactos`) and no `Usuarios` or `Administración`. Run `$V shot users impersonating`, then `$V ab find role button click --name "Volver a mi cuenta"`. The page reloads on `/dashboard` as the `sysadmin`, with all 7 cards back.
- **Scoped role view.** Sign in as `$E` in a second browser session, so the `sysadmin` session survives. Define `B() { agent-browser --session verify-suni-user "$@"; }`, request the link from `https://suni.localhost/`, read it from Mailpit as `magic_link` in the helper does, and open it with `B open "<link>"`. Then check:
  - As `salesperson`, the sidebar has `Inicio` and `Ventas` (`Clientes`, `Sucursales`, `Contactos`), with no `Administración` and no `Usuarios`. The dashboard has 3 cards (`sysadmin` has 7). `B open https://suni.localhost/users`, `/suppliers`, `/ingredients` and `/purchases` each redirect to `/dashboard`.
  - Customer, branch and contact scoping checks for this account are in [Customers](./customers.md) and [Branches and contacts](./branches-contacts.md).
  - Close that session with `B close` when done.

## Gotchas

- `apps/web/src/routes/_auth/users/route.tsx` declares `staticData: { permissions: { user: ["list"] } }` (enforced centrally in `apps/web/src/routes/_auth/route.tsx`), and the sidebar hides `Usuarios` with `can(...)` from `/_auth` route context. Every `users.*` procedure except `me` declares `.meta({ permissions })` on `protectedProcedure`. Suspend, reactivate and impersonate call Better Auth's admin endpoints instead.
- Saving your own row with any role other than `Administrador del sistema` fails with the toast `No puedes quitarte el rol de administrador del sistema`.
- After a dialog closes, its fade-out overlay still covers the page for a moment. Run `$V settle` before the next row action.
- A role change or a suspension reaches an open session on its next request, because the session is not cached in a cookie. A suspended user's next query fails with the toast `Inicia sesión para continuar`, and the next navigation sends them to `/`.
- Search is debounced. Right after `fill`, the table still lists every user, and `find role button --name "Suspender"` clicks the first row's button. Wait until exactly one row is left before acting on a row.
- The confirm buttons in the status dialogs share their names with the row buttons (`Suspender`, `Activar`). The open modal makes the row inert, so the second `find role button` hits the dialog.
- `Editar`, `Suplantar` and the status button are icon buttons. Their accessible names come from screen-reader-only text, which changes when they are disabled (`No puedes suplantar a un administrador del sistema` on other `sysadmin` rows).
- `Suplantar` and `Volver a mi cuenta` each do a full page reload to `/dashboard`.
- There is no delete. Suspend leftover test users and report their emails.
