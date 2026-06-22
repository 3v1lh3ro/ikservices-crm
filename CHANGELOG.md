# Changelog

Registro de cambios del CRM IKServices. Las versiones más recientes van arriba.
Fechas en formato AAAA-MM-DD.

## 2026-06-22 — Lote "Observaciones CRM"

Atención a las observaciones del PDF `docs/OBSERVACIONES CRM.pdf`. Incluye 2
correcciones de bugs y 4 funcionalidades nuevas. Desplegado a producción
(backend `00020-zw9`); cambios de esquema aplicados a mano en Cloud SQL.

### Corregido
- **Procesos**: el botón de "Acciones" (check verde) en el detalle del cliente
  finalizaba el proceso automáticamente. Ahora abre el selector de estado para
  cambiar solo la etapa actual.
- **Permisos**: el rol `AUXILIAR_JURIDICO` no existía, dejando sin acceso a los
  usuarios del área jurídica. Se agregaron los roles `AUXILIAR_JURIDICO` y
  `COORDINADOR_JURIDICO` (área LEGAL) con sus permisos por defecto.

### Agregado
- **Clientes / prospectos**: seguimiento comercial con estado (No contratado,
  Cotizado, En seguimiento, Perdido, Contratado), área de interés y observación.
  Los datos de empresa (razón social, NIT, representante legal, etc.) pasan a ser
  opcionales para registrar prospectos solo con datos básicos. Filtro por estado
  comercial en el listado.
- **Exportar a Excel**: botón para exportar el listado de clientes a CSV
  (compatible con Excel).
- **Procesos**: los responsables (Responsable / Elaborado por / Aprobado por)
  permiten, además de usuarios, opciones especiales: IKS (empresa) y las áreas
  (MinTIC, Contable, Jurídica, Comercial).
- **Bitácora de cliente**: módulo nuevo `client-notes` y pestaña "Bitácora" en el
  detalle del cliente para registrar observaciones de llamadas, con autor y fecha.
- **Documentos**: vista agrupada por cliente y carpeta (antes tabla plana
  mezclada), filtro por cliente y columna "Subido por". Nuevas carpetas en
  Contabilidad: CC Representante Legal, CC Socio 1/2/3 y Contrato.
- **Clientes**: responsabilidades DIAN nuevas: "Informante de Beneficiarios
  Finales" y "Obligado a llevar contabilidad".

### Esquema de base de datos
- `clients`: + `commercialStatus`, `commercialArea`, `commercialNotes`;
  `companyName`, `nit`, `legalRepresentative` pasan a NULL permitido.
- `processes`: `assignedToId` pasa a NULL permitido; + `assignedToLabel`,
  `approvedByLabel`, `elaboratedByLabel`.
- Nueva tabla `client_notes`.
