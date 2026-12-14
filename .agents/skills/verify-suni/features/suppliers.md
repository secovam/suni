# Suppliers

Suppliers (`Proveedores`) is a supplier directory in the sidebar's `Administración` section, accessible only to roles with `supplier:read` (`sysadmin` and `admin`). Users with access can list, view, create, edit, archive and unarchive suppliers; only active suppliers can be edited. Roles without `supplier:read` (`sales_manager`, `salesperson`) do not see `Proveedores` and are redirected to `/dashboard`. The form fills the address from the postal code, like the customer form.

## Sub-features

- `suppliers-list` shows cards with the tabs `Activos`, `Archivados` and `Todos`, a search on the business name (`?name=`), and loading, empty (`No hay proveedores para mostrar`) and error states.
- `suppliers-create` validates with the shared Zod schema, looks up the postal code, saves, and returns to the list.
- `suppliers-detail` shows the name, `RFC <rfc>`, `Dirección fiscal` and `Teléfono` (with `ext. N` when set), an `Archivado` badge when archived, and the tab list `Secciones del proveedor`: `Datos generales`, `Catálogo de productos`, `Órdenes de compra` (requires `purchase:read`), and the disabled `Cotizaciones`, `Documentos Fiscales` and `Portal de facturación` with a `Pronto` badge. An unknown id shows `No se pudo cargar el proveedor. Puede que ya no exista.` and `Volver a proveedores`.
- `suppliers-catalog` lists in `Catálogo de productos` the ingredients this supplier offers, archived offers included, with the price (`$300.00 MXN / kg` or `Sin precio`) and a link to the ingredient. Empty: `Este proveedor aún no tiene ingredientes`. Offers are added from the ingredient page; see [Ingredients](./ingredients.md).
- `suppliers-orders` (requires `purchase:read`) groups this supplier's purchase orders in `Órdenes de compra` into the collapsible sections `Borradores`, `Generadas`, `Enviadas`, `Confirmadas` and `Canceladas` (collapsed at first). Empty: `Este proveedor no tiene órdenes de compra.` See [Purchases](./purchases.md).
- `suppliers-edit` changes a supplier and returns to its detail page.
- `suppliers-archive` archives and unarchives from the detail page, the card menu, or the archived card's footer.
- `suppliers-unauthorized` redirects roles without `supplier:read` (`sales_manager`, `salesperson`) from any `/suppliers` URL to `/dashboard`.

## How to get to it (user POV)

- Sidebar section `Administración` (with `Ingredientes` and `Órdenes de compra`), link `Proveedores`, goes to `/suppliers`. The dashboard card is the link `Proveedores Administración`.
- `Nuevo proveedor` goes to `/suppliers/new`.
- A card's title link or `Ver detalles` goes to `/suppliers/<id>`. The card menu `Acciones de <name>` offers `Editar` and `Archivar`. An archived card has a footer button `Desarchivar <name>`.
- The detail page has `Editar` (`/suppliers/<id>/edit`) and `Archivar` or `Desarchivar`.

## Driving it with agent-browser

Preconditions:

- Signed in with `$V login`.
- `SN="Proveedor Verify $(cat /tmp/verify-suni/state/run_id)"` matches no supplier.

- **Open list.** From `/dashboard`, run `$V ab find role link click --name "Proveedores Administración"` and `$V ab wait --text "Consulta el directorio de proveedores"`. Run `$V shot suppliers list-empty` if there are none.
- **Invalid submit.** Run `$V ab find role button click --name "Nuevo proveedor"` and `$V ab wait --text "Registra un proveedor en el directorio"`. Run `$V ab find role button click --name "Crear"`. The alerts `La razón social es requerida`, `RFC no válido`, `Debe tener 10 dígitos`, `Debe tener 5 dígitos`, `La colonia es requerida`, `El municipio es requerido`, `El estado es requerido`, `La calle es requerida` and `El número exterior es requerido` appear. Run `$V shot suppliers create-errors`.
- **Create.** Fill `Razón social` with `$SN`, `RFC` with `pvs010101ab1`, `Teléfono` with `8111111111` and `Extensión` with `12`. `$V ab eval 'document.querySelector("#rfc").value'` is `PVS010101AB1`, because the field uppercases. Fill `Código postal` with `64000`, wait for `#city`, pick `Colonia` by typing `Monterrey Centro` and pressing `Enter`, and fill `Calle` and `Número exterior`. Run `$V shot suppliers create-filled`, then `$V ab find role button click --name "Crear"` and `$V ab wait --text "Proveedor creado"`. The page returns to `/suppliers`, and the card shows `PVS010101AB1`, `Monterrey Centro, Monterrey`, `Nuevo León · CP 64000` and `8111111111 ext. 12`.
- **Stored row.** `$V sql "select rfc, suburb, phone_extension, archived from supplier where name = '$SN'"` returns `PVS010101AB1 | Monterrey Centro | 12 |`.
- **Detail.** Run `$V ab find role link click --name "Ver detalles"` and `$V ab wait --text "Dirección fiscal"`. Run `$V shot suppliers detail`. Click the tab `Catálogo de productos` and wait for `Este proveedor aún no tiene ingredientes`, then the tab `Órdenes de compra` and wait for `Este proveedor no tiene órdenes de compra.`. After [Ingredients](./ingredients.md) and [Purchases](./purchases.md) ran, the same tabs show the offer and the orders.
- **Edit.** Run `$V ab find role button click --name "Editar"` and `$V ab wait --text "Editar proveedor"`. Change `Calle`, then `$V ab find role button click --name "Guardar"` and `$V ab wait --text "Proveedor actualizado"`. The page returns to the detail page with the new street.
- **Archive.** Run `$V ab find role button click --name "Archivar"` and `$V ab wait --text "Esto archivará al proveedor"`. The dialog title is `¿Quieres archivar al proveedor $SN?`. Confirm with `$V ab find role button click --name "Archivar"` and wait for `Proveedor archivado`. The page shows `Archivado`, `Editar` is gone, and the button is `Desarchivar`. Run `$V shot suppliers archived-detail`. Opening `/suppliers/<id>/edit` now ends on `/suppliers/<id>`.
- **Unarchive.** Open `/suppliers?status=archived`, run `$V ab find role button click --name "Desarchivar $SN"` and `$V ab wait --text "Esto restaurará al proveedor"`, then confirm with `$V ab find role button click --name "Desarchivar"`. Wait for `Proveedor desarchivado`; `archived is null` returns `t`. Run `$V shot suppliers unarchived`.
- **Card menu archive.** On `/suppliers`, run `$V ab find role button click --name "Acciones de $SN"`. The menu `Acciones` has `Editar` and `Archivar`. Archive through it so the run leaves the supplier archived.
- **Unauthorized role.** In a `salesperson` or `sales_manager` session (see [Users](./users.md)), the sidebar and dashboard hide `Proveedores`, and opening `/suppliers`, `/suppliers/new` or `/suppliers/<id>` redirects to `/dashboard`.

## Gotchas

- The `Administración` sidebar section is a toggle that stays open after you leave it (see [Driving conventions](./README.md#driving-conventions)).
- Archiving a supplier does not archive its offers. On the ingredient page the offer shows `Proveedor archivado`, and its menu has only the disabled `Desarchiva primero el proveedor`.
- In `Órdenes de compra`, a cancelled order sits in the collapsed `Canceladas` section; click `Canceladas <n>` before looking for it.
- Route access is guarded by `staticData: { permissions: { supplier: [...] } }`, and the API enforces `.meta({ permissions })` on every `suppliers.*` procedure.
- The card menu button is named `Acciones de <name>`, not `Abrir menú` as on customer cards.
- The list always fetches every status and filters in the browser, so tab counts update without a refetch.
- `Colonia` is a react-select combobox; type and press `Enter`.
- The RFC must match `^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$` and is not unique.
- Suppliers stay in the shared database. Leave yours archived and report the names.
