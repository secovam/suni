# Ingredients

The ingredient catalog (`Catálogo de ingredientes`) lists the substances Suni buys from its suppliers and is restricted to roles with `ingredient:read` (`sysadmin` and `admin`). Users with access can list, view, create, edit, archive and unarchive ingredients, their presentations (named packages with a content and a price per package) and their supplier offers (an active supplier with an optional price per kg, L or pieza). Roles without `ingredient:read` (`sales_manager`, `salesperson`) do not see `Ingredientes` and are redirected to `/dashboard`. Create and edit happen in dialogs. An ingredient's unit is locked once it has any offer or presentation. Archiving does not cascade in the database: an archived ingredient makes its presentations and offers read-only, and an archived supplier marks its offers `Proveedor archivado`.

## Sub-features

- `ingredients-list` shows the `Ingredientes` table (`Ingrediente`, `Unidad`, `Proveedores`, `Mejor precio`) with the tabs `Activos`, `Archivados` and `Todos` (`?status=`, no counts) and the search `Buscar por nombre de la sustancia` (`?name=`). Search with no match shows `No se encontraron ingredientes`.
- `ingredients-create` opens the dialog `Nuevo ingrediente` with `Nombre de la sustancia`, `Categoría` (`Reactivos` by default), `Unidad de medida` (`Masa (kg)` by default) and the optional `URL de la imagen`. `Crear ingrediente` shows `Ingrediente creado` and opens the detail page. A duplicate name, ignoring case, shows `Ya existe un ingrediente con ese nombre`.
- `ingredients-edit` opens `Editar ingrediente` from the detail page or the row menu; `Guardar cambios` shows `Ingrediente actualizado`.
- `ingredients-unit-lock` disables `Unidad de medida` with the hint `No se puede cambiar porque ya tiene proveedores, presentaciones o compras`.
- `ingredients-detail` shows the name, the summary (`Categoría`, `Mejor precio`, `Proveedores activos`), and the sections `Presentaciones` and `Proveedores`. It has no tabs. An unknown id shows `No se pudo cargar el ingrediente. Puede que ya no exista.` and `Volver al catálogo`.
- `ingredients-presentations` adds (`Agregar presentación`), edits and archives presentations with `Nombre de la presentación`, `Contenido (kg)` and `Precio por envase (MXN)`. The radios `Activas`, `Archivadas` and `Todas` filter them.
- `ingredients-offers` adds a supplier (`Agregar proveedor`) with `Proveedor` and `Precio por kg (MXN)`. The menu `Acciones de <supplier>` has `Editar precio` and `Archivar` or `Desarchivar`. The cheapest active offer gets `Mejor precio`.
- `ingredients-archive` archives and unarchives the ingredient from the detail page or the row menu `Acciones de <name>`.
- `ingredients-unauthorized` redirects roles without `ingredient:read` (`sales_manager`, `salesperson`) from any `/ingredients` URL to `/dashboard`.

## How to get to it (user POV)

- Sidebar section `Administración`, link `Ingredientes`, goes to `/ingredients`. The dashboard card is the link `Ingredientes Administración`.
- A row's name link (the whole row) goes to `/ingredients/<id>`.
- There are no `/new` or `/edit` routes. Everything else is a dialog on the list or the detail page.

## Driving it with agent-browser

Preconditions:

- Signed in with `$V login`.
- `R=$(cat /tmp/verify-suni/state/run_id)`, `IN="Verify Suni $R ingrediente"` matches no ingredient, and `SN="Proveedor Verify $R"` is an active supplier created through [Suppliers](./suppliers.md).

- **Open list.** From `/dashboard`, run `$V ab find role link click --name "Ingredientes Administración"` and `$V ab wait --text "Catálogo de ingredientes"`. Run `$V shot ingredients list`.
- **Invalid create.** Run `$V ab find role button click --name "Nuevo ingrediente"` and `$V ab wait --text "Registra una sustancia en el catálogo"`. Fill `URL de la imagen` with `ftp://x` and click `Crear ingrediente`. `El nombre de la sustancia es requerido` and `La imagen debe tener una URL HTTP o HTTPS válida` appear. Fill `URL de la imagen` with `https://example.com/x.png`.
- **Create.** Fill `Nombre de la sustancia` with `$IN`. Run `$V ab find label "Categoría" fill "Esencias"` and `$V ab press Enter`. Set `Unidad de medida` to `Volumen` the same way; the hint ends in `por L`. Set it back to `Masa`; the hint ends in `por kg`. Click `Crear ingrediente` and wait for `Ingrediente creado`. The URL is `/ingredients/<id>`, and the page shows `Sin precio`, `Sin proveedores`, `Este ingrediente solo tiene la opción base.` and `Este ingrediente aún no tiene proveedores`. `$V sql "select category, unit from ingredient where name='$IN'"` returns `essence | g`. Run `$V settle`.
- **Edit.** Click `Editar`, wait for `Editar ingrediente`, set `Categoría` to `Reactivos`, click `Guardar cambios` and wait for `Ingrediente actualizado`.
- **Presentation.** Click `Agregar presentación` and wait for `Define el contenido`. Clicking `Guardar` empty shows `Indica el nombre`. Fill `Nombre de la presentación` with `Garrafa`, `Contenido (kg)` with `20` and `Precio por envase (MXN)` with `1500`, click `Guardar`, and wait for `Presentación creada`. The row shows `20 kg` and `$1,500.00 MXN`.
- **Unit lock.** Click `Editar` and wait for `No se puede cambiar porque ya tiene proveedores, presentaciones o compras`. Run `$V shot ingredients unit-locked`, then click `Cancelar`.
- **Presentation archive.** Run `$V ab find role button click --name "Acciones de Garrafa"`, then the menuitem `Archivar`. Wait for `¿Quieres archivar la presentación Garrafa?`, confirm `Archivar`, and wait for `Presentación archivada`. Click the radio `Archivadas`, unarchive through the same menu, and wait for `Presentación desarchivada`.
- **Offer.** Click `Agregar proveedor` and wait for `Indica quién vende este ingrediente`. Run `$V ab find label "Proveedor" fill "$SN"`, `$V ab press Enter`, and fill `Precio por kg (MXN)` with `250`. Click `Agregar` and wait for `Proveedor agregado al ingrediente`. The offer shows `$250.00 MXN / kg` and `Mejor precio`. `$V sql "select price from ingredient_supplier s join ingredient i on i.id=s.ingredient_id where i.name='$IN'"` returns `0.250000`, the price per gram.
- **Offer edit and archive.** Open `Acciones de $SN`, pick `Editar precio`, fill `300`, click `Guardar`, and wait for `Precio actualizado`. Archive through the same menu (`¿Quieres archivar la oferta del proveedor`, then `Oferta archivada`), then unarchive it (`Oferta desarchivada`). Run `$V shot ingredients offers`.
- **Supplier catalog.** Click the `$SN` link in the offer and the tab `Catálogo de productos`. It shows `$IN` and `$300.00 MXN / kg`.
- **Archive.** Back on the ingredient, click `Archivar`, wait for `Esto archivará al ingrediente`, confirm `Archivar`, and wait for `Ingrediente archivado`. Only `Desarchivar` is left: no `Editar`, `Agregar presentación`, `Agregar proveedor` or row menus. Open `/ingredients?status=archived&name=$R`, use `Acciones de $IN` → `Desarchivar`, confirm, and wait for `Ingrediente desarchivado`.
- **Error page.** Open `/ingredients/xxxxxxxxxxxxxxxxxxxxxxxx` and wait for `No se pudo cargar el ingrediente`.
- **Unauthorized role.** In a `salesperson` or `sales_manager` session (see [Users](./users.md)), the sidebar and dashboard hide `Ingredientes`, and opening `/ingredients` or `/ingredients/<id>` redirects to `/dashboard`.

## Gotchas

- `Categoría`, `Unidad de medida` and `Proveedor` are react-select comboboxes: `find label <x> fill <option text>` then `press Enter`.
- Button names repeat: `Agregar proveedor` is both the section button and the dialog title, and `Archivar` is both the page button and the confirm button. The open dialog makes the page inert, so the second `find role button` hits the dialog.
- The `Proveedor` picker lists only active suppliers with no offer yet, archived offers included. With none left it shows `No hay proveedores activos sin una oferta para este ingrediente.`
- The price fields ignore keystrokes that are not a number with up to two decimals; `,` and `.` both work.
- The UI disables the unit before the API's unit-lock error can fire. Prove the lock with the hint, not a toast. Archiving the offer or presentation does not unlock it.
- The presentation status filter is a radio group (`Activas`, `Archivadas`, `Todas`) that appears once a presentation exists, not tabs.
- Ingredients, presentations and offers stay in the shared database. Leave the ingredient archived and report the names.
