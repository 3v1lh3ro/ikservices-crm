import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

config({ path: join(__dirname, '../../.env') });

const socketPath = process.env.INSTANCE_UNIX_SOCKET;

export default new DataSource({
  type: 'postgres',
  ...(socketPath
    ? { host: socketPath, extra: { socketPath } }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5435', 10),
      }),
  username: process.env.DB_USERNAME || 'ikservices',
  password: process.env.DB_PASSWORD || 'ikservices_dev',
  database: process.env.DB_DATABASE || 'ikservices_crm',
  entities: [join(__dirname, '../modules/**/*.entity.ts')],
  migrations: [join(__dirname, '../migrations/*.ts')],
  synchronize: false,
});
