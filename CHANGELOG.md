# Changelog

Registro de cambios del CRM IKServices. Las versiones más recientes van arriba.
Fechas en formato AAAA-MM-DD.

## 2026-07-06 — Área y roles SST (Seguridad y Salud en el Trabajo)

### Agregado
- **Nueva área SST**: se suma al catálogo de áreas del sistema (`SYSTEM_AREAS`,
  enum `Area`), entre Jurídico y Comercial.
- **Roles SST**: `COORDINADOR_SST` (Coordinador SST) y `AUXILIAR_SST`
  (Auxiliar SST), mismo esquema de permisos que sus equivalentes jurídicos.
  El Coordinador tiene acceso completo a los módulos del área (contratos,
  hojas de vida, terceros, asesorías, acompañamientos) y el Auxiliar acceso de
  escritura, replicando exactamente los controles del área Jurídica. Aparecen
  como pestañas en **Permisos por Rol** (autogeneradas del catálogo) y se pueden
  ajustar/restaurar a defaults ahí mismo.
- **Coherencia de área SST** en el frontend: seleccionable al crear procesos
  (con etapas por defecto: Diagnóstico → Planeación → Implementación →
  Seguimiento → Entrega), responsable especial "Área SST", y carpetas
  sugeridas al subir documentos (SG-SST, Matriz de riesgos, Políticas,
  Capacitaciones, Exámenes médicos, Actas COPASST, Reporte de incidentes).

> Los roles y el área se siembran automáticamente al arrancar el backend
> (`onModuleInit` de `RolesService`, `AreasService` y `PermissionsService`).
> En producción no requiere migración manual: al desplegar, el auto-seed crea
> los registros faltantes sin pisar la configuración existente.

## 2026-06-23 — Documentos en Google Cloud Storage + Ver/Descargar

> Desplegado a producción: backend `00021-dj4`, frontend `00018-c78`.
> Nota: los documentos subidos antes de este despliegue se perdieron (estaban en
> el disco efímero de Cloud Run); deben volver a subirse.

### Corregido
- **Documentos**: el botón de descarga apuntaba a `http://localhost:3000`, por lo
  que no funcionaba en producción. Además, los archivos se guardaban en el disco
  local del contenedor de Cloud Run (efímero), lo que provocaba que se perdieran
  al reiniciarse o repartirse entre instancias.

### Agregado / Cambiado
- **Almacenamiento en GCS**: los archivos de documentos ahora se guardan en el
  bucket **privado** `ikservices-documents` (mismo enfoque que los avatares, pero
  sin acceso público por tratarse de información sensible de clientes). Nuevo
  `DocumentStorageService`.
- **Servir archivos por el backend autenticado**: nuevo endpoint
  `GET /documents/:id/file` (requiere permiso `documentos:ver`) que entrega el
  archivo en línea (ver) o forzando descarga (`?download=1`), con su tipo MIME.
- **Botones Ver y Descargar**: en el listado de documentos y en el detalle del
  cliente. "Ver" abre el archivo en una pestaña nueva; "Descargar" lo baja con su
  nombre original. La descarga del archivo viaja autenticada (sin URL pública).
- **Límite de 25 MB** por archivo al subir.

> Requiere bucket `ikservices-documents` (creado, privado, con `objectAdmin` para
> el service account de Cloud Run) y la env var `GCS_DOCUMENTS_BUCKET` en el
> backend (agregada a `cloudbuild.yaml`). Sin esa variable, cae a disco local
> (desarrollo). Los archivos subidos antes de este cambio (en disco efímero) no se
> recuperan; sus registros en la base quedan sin archivo asociado.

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
