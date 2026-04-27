/**
 * Pre-sync migration: convierte columnas enum legacy a varchar antes de que
 * TypeORM intente synchronize. Necesario porque Postgres no permite ALTER
 * directo de enum a varchar sin USING cast, y TypeORM no siempre lo emite.
 *
 * Es idempotente: si la tabla aún no existe o ya está convertida, no hace nada.
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const { Client } = require('pg');

function makeClient() {
  return new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USERNAME || 'ikservices',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE || 'ikservices_crm',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  });
}

async function connectWithRetry(maxAttempts = 15, delayMs = 1000) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const client = makeClient();
    try {
      await client.connect();
      if (attempt > 1) console.log(`[pre-sync] conectado tras ${attempt} intentos`);
      return client;
    } catch (e) {
      if (attempt === maxAttempts) {
        throw new Error(`No se pudo conectar tras ${maxAttempts} intentos: ${e.message}`);
      }
      if (attempt === 1) console.log(`[pre-sync] esperando que el proxy/BD esté listo...`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function main() {
  const client = await connectWithRetry();

  // ¿Existe la tabla users?
  const tableCheck = await client.query(
    `SELECT 1 FROM information_schema.tables WHERE table_name = 'users' LIMIT 1`,
  );
  if (tableCheck.rows.length === 0) {
    console.log('[pre-sync] tabla users aún no existe — TypeORM la creará desde cero.');
    await client.end();
    return;
  }

  // Diagnóstico: imprimir estado actual de columnas relevantes
  const colInfo = await client.query(
    `SELECT column_name, data_type, character_maximum_length, is_nullable
     FROM information_schema.columns
     WHERE table_name = 'users' AND column_name IN ('role', 'area')
     ORDER BY column_name`,
  );
  for (const row of colInfo.rows) {
    console.log(
      `[pre-sync] users.${row.column_name}: ${row.data_type}${
        row.character_maximum_length ? `(${row.character_maximum_length})` : ''
      } nullable=${row.is_nullable}`,
    );
  }

  const columns = ['role', 'area'];
  for (const col of columns) {
    const result = await client.query(
      `SELECT data_type FROM information_schema.columns
       WHERE table_name = 'users' AND column_name = $1`,
      [col],
    );
    if (result.rows.length === 0) continue;
    const dataType = result.rows[0].data_type;
    if (dataType === 'USER-DEFINED') {
      console.log(`[pre-sync] convirtiendo users.${col} de enum a varchar(40)...`);
      await client.query(
        `ALTER TABLE users ALTER COLUMN ${col} TYPE varchar(40) USING ${col}::text`,
      );
    }
  }

  // Limpiar nulls residuales en role (efecto colateral de sincronizaciones previas fallidas)
  const nullRoles = await client.query(
    `SELECT id, email FROM users WHERE role IS NULL`,
  );
  if (nullRoles.rows.length > 0) {
    console.warn(
      `[pre-sync] ${nullRoles.rows.length} usuario(s) con role NULL. Asignando 'CLIENT' como fallback:`,
    );
    for (const u of nullRoles.rows) console.warn(`  - ${u.email} (${u.id})`);
    await client.query(`UPDATE users SET role = 'CLIENT' WHERE role IS NULL`);
  }

  // Asegurar NOT NULL en role
  await client.query(`ALTER TABLE users ALTER COLUMN role SET NOT NULL`);

  // Eliminar tipos enum huérfanos para que TypeORM no los recree
  for (const enumType of ['users_role_enum', 'users_area_enum']) {
    try {
      await client.query(`DROP TYPE IF EXISTS ${enumType}`);
    } catch (e) {
      // Si algo todavía depende del tipo, lo dejamos — TypeORM puede convivir.
      console.warn(`[pre-sync] no se pudo eliminar ${enumType}: ${e.message}`);
    }
  }

  await client.end();
  console.log('[pre-sync] migración previa completada.');
}

main().catch((e) => {
  console.error('[pre-sync] error:', e.message);
  process.exit(1);
});
