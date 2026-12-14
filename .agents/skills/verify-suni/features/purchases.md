# Purchases

Purchases appear in the UI as `Órdenes de compra` and require `purchase:read` (`sysadmin` and `admin`), in the web app and on the API. A purchase (folio `CG-000123`) holds lines picked from the ingredient catalog; each line is one ingredient from one supplier, bought in the ingredient's unit (`Base`) or as one of its presentations. Saving splits the purchase into one purchase order per supplier (folio `OC-000123`). The status runs `Borrador` → `Generada` → `Enviada` → `Confirmada`, and `Cancelar compra` works from any status except `Cancelada`. A single order can be cancelled once the purchase is generated; if other orders stay active, the purchase shows `Cancelación parcial`. There is no delete and no way back from a cancellation.

## Sub-features

- `purchases-list` groups purchases into collapsible sections with counts (`Borradores`, `Generadas`, `Enviadas`, `Confirmadas`, `Canceladas`, the last collapsed at first). Each row is a link with the supplier or `Compra con N proveedores`, `Folio CG-…`, the date, `N partidas`, the total and the status badge. Empty: `No hay órdenes de compra para mostrar.`
- `purchases-filters` searches by folio (`Buscar por folio`, `?folio=`), filters by supplier and ingredient (`Filtrar por proveedor`, `Filtrar por ingrediente`) and by date (`Desde`, `Hasta`), toggles `Más recientes primero` / `Más antiguas primero` (`?sortOrder=asc`), and resets with `Limpiar filtros`.
- `purchases-create` is the page `Nueva compra`: the sheet `Agregar ingredientes`, the lines under each supplier with `Subtotal`, the summary card with `Órdenes por generar`, `Notas` and `Total estimado`, and the buttons `Generar orden` (toast `Orden generada`) and `Guardar borrador` (toast `Borrador guardado`).
- `purchases-leave-guard` asks `¿Salir de la orden de compra?` (`Continuar editando`, `Salir sin guardar`, `Guardar borrador`) when leaving with unsaved changes.
- `purchases-detail` shows `Compra general` (or the supplier name when there is one order), the folio and status, `Proveedores vigentes X de N`, and one card per order with `Ver orden individual`. An unknown id shows `No se pudo cargar la compra. Puede que ya no exista.`
- `purchases-edit` reopens a draft through `Editar borrador` at `/purchases/<id>/edit`, titled `Editar borrador de compra`. Any other status redirects to the detail page.
- `purchases-status` sends (`Enviar orden`, `¿Enviar la compra?`, `Confirmar envío`, toast `Compra marcada como enviada`), confirms (`Confirmar compra`, `¿Confirmar la compra?`, toast `Compra confirmada`) and cancels (`Cancelar compra`, `¿Cancelar esta compra?`, toast `Compra cancelada`).
- `purchase-order-detail` is `/purchases/<id>/orders/<orderId>`, described as `Orden OC-… de la compra CG-…`, with `Cancelar orden` (`¿Cancelar esta orden?`, toast `Orden cancelada`).
- `purchases-unauthorized` hides the sidebar link, the dashboard card and the supplier tab from roles without `purchase:read` (`sales_manager`, `salesperson`), and sends every `/purchases` URL to `/dashboard`.

## How to get to it (user POV)

- Sidebar section `Administración`, link `Órdenes de compra`, goes to `/purchases`. The dashboard card is the link `Órdenes de compra Administración`.
- `Nueva compra` on the list goes to `/purchases/new`.
- A supplier's detail page has the tab `Órdenes de compra` with that supplier's orders; see [Suppliers](./suppliers.md).

## Driving it with agent-browser

Preconditions:

- Signed in with `$V login`.
- Two active offers from different suppliers, one with a presentation, built through [Suppliers](./suppliers.md) and [Ingredients](./ingredients.md): `IN`/`SN` with the presentation `Garrafa`, and `IN2`/`SN2`. Purchases have no name, so put `N="Verify Suni $R"` in `Notas` and find the purchase by it.
- A viewport at least 1024 px wide (`$V ab set viewport 1440 900`). Below `lg`, the summary's save buttons move to a sticky bar.

- **Open list.** From `/dashboard`, run `$V ab find role link click --name "Órdenes de compra Administración"` and `$V ab wait --text "Consulta compras generales"`. Run `$V shot purchases list`.
- **Lines.** Click `Nueva compra` and wait for `Se genera una orden por proveedor`. Two buttons are named `Agregar ingredientes` while there are no lines; click either by its ref. Wait for `Busca ingredientes y selecciónalos`, fill `Ingrediente` with `$R`, then click `Agregar $IN de $SN` and `Agregar $IN2 de $SN2`. Wait for `2 partidas en la orden` and click `Listo`.
- **Presentation and notes.** Take the ref of `combobox "Presentación de $IN"` from `snapshot -i`, run `$V ab focus @<ref>`, `press ArrowDown` twice and `press Enter`; the line's `Importe` becomes `$1,500.00`. Fill `Notas` with `$N`. Run `$V shot purchases create-filled`.
- **Leave guard.** With `Administración` open in the sidebar, click the link `Proveedores`. Wait for `¿Salir de la orden de compra?`, run `$V shot purchases leave-guard`, and click `Continuar editando`.
- **Draft.** Click `Guardar borrador` by its ref in the summary and wait for `Borrador guardado`. The detail page shows `Compra general`, `Borrador` and `Proveedores vigentes 2 de 2`. `$V sql "select folio, status from purchase where notes='$N'"` returns `CG-… | draft`.
- **Generate.** Click `Editar borrador`, wait for `Editar borrador de compra`, click `Generar orden`, and wait for `Orden generada`. The badge is `Generada`, and `purchase_order` has two rows for the purchase. Opening `/purchases/<id>/edit` now ends on `/purchases/<id>`.
- **Send.** Click `Enviar orden`, wait for `¿Enviar la compra?`, click `Confirmar envío`, and wait for `Compra marcada como enviada`.
- **Cancel one order.** Click the first `Ver orden individual` by its ref and wait for `de la compra`. Click `Cancelar orden`, wait for `¿Cancelar esta orden?`, click `Cancelar orden` again, and wait for `Orden cancelada`; the button is gone. Back on the purchase, wait for `Cancelación parcial` and `1 de 2`. Run `$V shot purchases partial`.
- **Confirm.** Click `Confirmar compra`, wait for `¿Confirmar la compra?`, click `Confirmar compra` again, and wait for `Compra confirmada`.
- **Filters.** On `/purchases`, fill `Buscar por folio` with the folio (`?folio=`), click `Más recientes primero` (`?sortOrder=asc`), and run `$V ab find label "Filtrar por proveedor" fill "$SN2"` and `press Enter` (`?supplierId=`). The row shows `Compra con 2 proveedores` under `Confirmadas`. Click `Limpiar filtros`; the query string is empty.
- **Cancel the purchase.** On the detail page, click `Cancelar compra`, wait for `¿Cancelar esta compra?`, confirm `Cancelar compra`, and wait for `Compra cancelada`. No action buttons are left. `$V sql "select status, cancelled_at is not null from purchase where notes='$N'"` returns `cancelled | t`. On `/purchases`, click `Canceladas 1` to see the row.
- **Error page.** Open `/purchases/xxxxxxxxxxxxxxxxxxxxxxxx` and wait for `No se pudo cargar la compra`.
- **Unauthorized role.** In a `salesperson` or `sales_manager` session (see [Users](./users.md)), the sidebar and the dashboard have no `Órdenes de compra`, and `/purchases` ends on `/dashboard`.

## Gotchas

- Confirm buttons share their trigger's name (`Confirmar compra`, `Cancelar compra`, `Cancelar orden`). The open dialog makes the page inert, so a second `find role button` hits the dialog.
- The presentation select is a non-searchable react-select inside a clickable line, so `find role combobox click` reports the line as covering it. Focus it by ref and use the arrow keys.
- `Generar orden` needs a price on every line; a draft does not. Without one, the toast is `Asigna un precio al proveedor del ingrediente antes de generar la orden`.
- An ingredient can appear once per purchase. In the sheet, its offers from other suppliers read `En la orden con <supplier>` and cannot be added.
- `Canceladas` is collapsed at first, here and on the supplier's `Órdenes de compra` tab.
- Status changes cannot be undone and nothing is deleted. Leave the purchase `Cancelada` and report its folio.
