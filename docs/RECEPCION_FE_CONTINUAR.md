# Recepción FE (Facturas Electrónicas DIAN) — Continuar mañana

> Estado al **2026-06-17**. Objetivo: que el CRM **reemplace la herramienta "Procesador XML FE"**,
> descargando las facturas electrónicas directo del portal DIAN con UX **"pegar enlace + clic"**.

---

## ⏭️ LO PRIMERO MAÑANA (prueba en vivo, único pendiente)

Todo está construido y compila. Solo falta probar el descargador del portal con una **sesión real**
(el token de la DIAN es de un solo uso y vence rápido).

1. En el portal DIAN, pedir acceso con el **NIT** → llega un **correo con un enlace** `…/User/AuthToken?…`.
2. **NO abrir el enlace en el navegador** (si se abre, se consume). Copiar el enlace y pegarlo en:
   `docs/dian_link.txt` (solo el enlace, nada más).
3. Correr la prueba aislada (no toca la base de datos):
   ```bash
   node scripts/dian_portal_test.mjs 2026-06-01 2026-06-05
   # para Enviados:  node scripts/dian_portal_test.mjs 2026-06-01 2026-06-05 SENT
   ```
4. El script imprime: cookies obtenidas, token OK, documentos listados, ZIPs bajados y XML parseados.

**Si funciona:** el botón "Descargar del portal DIAN" en la UI queda 100% operativo → Recibidos reemplazado.
**Si falla:** revisar los puntos de "Riesgos/ajustes posibles" más abajo.

---

## ✅ Lo que YA está hecho (backend + frontend, typecheck exit 0)

### Backend — módulo `apps/backend/src/modules/electronic-invoices/`
- `entities/electronic-invoice.entity.ts` — cabecera. **CUFE único** → importar es idempotente.
- `entities/electronic-invoice-line.entity.ts` — líneas (detalle).
- `ubl-parser.service.ts` — parsea UBL 2.1 `Invoice`/`CreditNote` y **desenvuelve `AttachedDocument`**
  (la factura embebida en CDATA). **Probado contra 17 XML reales** + un AttachedDocument sintético.
- `dian-portal.service.ts` — **descargador del portal** (sesión por enlace → token → listar → ZIP → XML).
- `gmail-ingest.service.ts` — ingesta por correo IMAP (ruta DESCARTADA, ver abajo; el código quedó).
- `electronic-invoices.service.ts` — `importXmls` (dedupe CUFE), `findAll`, `summary`, `syncFromPortal`, `syncFromEmail`.
- `electronic-invoices.controller.ts` — endpoints.
- `electronic-invoices.module.ts` + registrado en `app.module.ts`.
- Deps agregadas (instaladas OK, JS puro): `fast-xml-parser`, `imapflow`, `mailparser`, `adm-zip`.

**Endpoints** (permiso reutilizado: `finanzas`):
| Método | Ruta | Qué hace |
|---|---|---|
| POST | `/electronic-invoices/import` | Sube N archivos XML → parsea y guarda |
| POST | `/electronic-invoices/sync-portal` | **Descarga del portal DIAN** con el enlace AuthToken |
| POST | `/electronic-invoices/sync-email` | Ingesta IMAP (ruta secundaria) |
| GET | `/electronic-invoices` | Lista con filtros (direction, fechas, NIT, búsqueda, paginación) |
| GET | `/electronic-invoices/summary` | Totales (conteo, subtotal, IVA, total) |
| GET | `/electronic-invoices/:id` | Detalle con líneas |
| DELETE | `/electronic-invoices/:id` | Eliminar |

### Frontend
- `services/electronicInvoices.service.ts`
- `pages/finances/ElectronicInvoicesPage.tsx` — pestañas Recibidos/Enviados, tarjetas de totales,
  filtros, tabla, detalle con líneas, modal **Importar XML** y modal **Descargar del portal DIAN**.
- Ruta `/electronic-invoices` en `App.tsx` + menú "Recepción FE" (icono InboxIn) en `Sidebar.tsx`.

---

## 🗺️ API del portal DIAN (reverse-engineered del HAR) — referencia clave

Base: `https://catalogo-vpfe.dian.gov.co`

1. **Sesión:** `GET /User/AuthToken?pk=idEmpresa|cedula&rk=cedula&token=GUID`
   → setea cookies de sesión (un cookie jar las captura). Enlace de **un solo uso**.
2. **Token anti-CSRF:** `GET /Document/Received` (o `/Document/Sent`) → en el HTML hay
   `<input name="__RequestVerificationToken" type="hidden" value="…">`. (Regex validada ✓)
3. **Listar (JSON, tipo DataTables):** `POST /Document/GetDocumentsPageToken`
   - Headers: `Content-Type: application/x-www-form-urlencoded`, `X-Requested-With: XMLHttpRequest`,
     `Origin`, `Referer`.
   - Body: `draw, start, length, StartDate=YYYY-MM-DD, EndDate=YYYY-MM-DD, DocumentTypeId=00,
     Status=0, FilterType=3 (Recibidos), RadianStatus=0, __RequestVerificationToken=<token>`.
   - Respuesta: `{ recordsTotal, data: [ { Id, SerieAndNumber, SenderCode/Name, ReceiverCode/Name,
     DocumentTypeId, EmissionDate, TotalAmount, TaxAmountIva, ... } ] }`. Paginar con `start`/`length`.
4. **Descargar:** `GET /Document/DownloadZipFiles?trackId={doc.Id}` → **ZIP** con el/los XML.
   - 🔑 **Descubrimiento clave: `trackId` = el campo `Id` de cada documento del listado** (confirmado).

---

## 🧠 Decisiones tomadas (no repetir el análisis)
- Fuente = **"El Facturando" de la DIAN** = portal `catalogo-vpfe.dian.gov.co`. Login sin clave por enlace al correo.
- **Ruta correo/IMAP DESCARTADA**: cada empresa tiene correo distinto (deissy.otaya, facturaelectronicaiks,
  gerencia@ikservices…); activar app-password por correo NO escala. El usuario quiere "pegar enlace + clic".
- **Ruta elegida = pegar el enlace AuthToken → el servidor inicia sesión (cookie jar) y descarga.**
  Sin navegador headless: peticiones HTTP normales con `fetch` nativo (Node 22) + cookie jar propio.

---

## ⚠️ Riesgos / ajustes posibles tras la prueba en vivo
- **Token en GET vs POST:** el código hace `GET /Document/Received` para sacar el token; en el HAR esa ruta
  fue POST (envío del filtro). Si el GET no trae el token, probar `GET /` (home) o ver dónde queda.
- **Enviados (`/Document/Sent`):** el `FilterType` para Enviados es una suposición (=2). Recibidos=3 confirmado.
  Confirmar corriendo el script con `SENT`.
- **ZIP del portal:** puede traer varios archivos (XML AttachedDocument + PDF + firma). El parser ya maneja
  AttachedDocument; los no-factura se ignoran. Dedupe por CUFE evita duplicados.
- **User-Agent:** se manda uno de navegador por si el portal bloquea clientes no-browser.

---

## 📌 Pendientes posteriores (no bloquean la prueba)
- **Export a Excel** de 2 hojas (DOCUMENTOS + DETALLE) igual que la herramienta (instalar `exceljs`).
- Afinar tarifa IVA en factura tipo SURAMERICA (monto OK, el % se lee 0).
- **Producción (Cloud Run, synchronize off):** crear a mano tablas `electronic_invoices` y
  `electronic_invoice_lines` antes de desplegar (igual que se hizo con el Área Jurídica).
- Limpiar `scripts/dian_portal_test.mjs` cuando ya no se use.

---

## 🗂️ Archivos de muestra usados
- `docs/FRA XML/FRA XML/{ENVIADOS,RECIBIDOS}/*.xml` — 17 XML reales (parser validado contra estos).
- `docs/enviados_*.xlsx` — export de la herramienta (mapa de campos).
- `C:\Users\eobyk\Downloads\catalogo-vpfe.dian.gov.co.har` — HAR de la sesión (de aquí salió la API).
