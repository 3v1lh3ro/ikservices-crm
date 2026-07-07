# Área y roles SST (Seguridad y Salud en el Trabajo)

> Agregado el 2026-07-06. Desplegado a producción: backend `00022-wnt`,
> frontend `00019-cm8`. Es un **espejo del área Jurídica**.

## Qué se agregó

- **Área nueva: `SST`** en el catálogo de áreas del sistema (orden 35, entre
  Jurídico y Comercial).
- **Dos roles del sistema:**
  - `COORDINADOR_SST` (Coordinador SST) — mismos permisos que `COORDINADOR_JURIDICO`.
  - `AUXILIAR_SST` (Auxiliar SST) — mismos permisos que `AUXILIAR_JURIDICO`.

### Permisos por defecto

| Módulo | Coordinador SST | Auxiliar SST |
|---|---|---|
| Clientes | ver/crear/editar | solo ver |
| Procesos | completo | solo ver |
| Actividades | completo | escritura |
| Documentos | completo | ver/crear |
| Finanzas | solo ver | sin acceso |
| Contratos, Hojas de vida, Terceros, Asesorías, Acompañamientos | completo | escritura |
| Auditoría | ver | sin acceso |
| Usuarios / Permisos | sin acceso | sin acceso |

Ambos ajustables desde **Permisos por Rol** (`/admin/permissions`), donde aparecen
como pestañas autogeneradas del catálogo, y restaurables a estos valores con
"Restaurar defaults".

## Archivos tocados

Patrón para agregar un área + sus roles (auto-seed en `onModuleInit`, sin
migración manual en producción):

| Archivo | Cambio |
|---|---|
| `apps/backend/src/modules/parameters/areas.service.ts` | `SYSTEM_AREAS` → área `SST` |
| `apps/backend/src/modules/parameters/roles.service.ts` | `SYSTEM_ROLES` → `COORDINADOR_SST`, `AUXILIAR_SST` |
| `apps/backend/src/modules/permissions/permissions.service.ts` | `STAFF_ROLES` + `DEFAULTS` de ambos roles |
| `packages/shared/src/enums.ts` | enum `Area` → `SST` |
| `apps/frontend/src/components/processes/ProcessModal.tsx` | SST seleccionable (AREAS, AREA_TYPES, responsable especial "Área SST", etapas) |
| `apps/frontend/src/components/documents/DocumentUploadModal.tsx` | `AREA_FOLDERS` → carpetas SST |

> El selector de rol/área al **crear usuario** (`UsersPage`) y las pestañas de
> **Permisos por Rol** son 100% dinámicos del catálogo — no hubo que tocarlos.
> Por eso SST aparece automáticamente una vez desplegado el backend.

## Despliegue

Los roles y el área son **filas de datos** sembradas por el auto-seed al arrancar
el backend, no cambios de esquema. Un `gcloud builds submit --config=cloudbuild.yaml`
normal los crea en la BD de producción sin intervención manual en Cloud SQL.

## Pendiente opcional (no solicitado)

- **Tipos de proceso propios de SST** (hoy la lista de tipos del área está vacía,
  igual que Marketing/Operaciones): requeriría un enum de tipos SST.
- **SST como "Área de interés"** en la ficha del cliente (`ClientModal`).
