import * as dotenv from 'dotenv';
dotenv.config();
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity } from '../modules/users/entities/user.entity';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'ikservices',
  password: process.env.DB_PASSWORD || 'ikservices_dev',
  database: process.env.DB_DATABASE || 'ikservices_crm',
  entities: [UserEntity],
  synchronize: false,
});

async function seed() {
  await dataSource.initialize();
  const usersRepo = dataSource.getRepository(UserEntity);

  const existingAdmin = await usersRepo.findOne({ where: { email: 'admin@ikservices.com.co' } });
  if (!existingAdmin) {
    const admin = usersRepo.create({
      firstName: 'Admin',
      lastName: 'IKServices',
      email: 'admin@ikservices.com.co',
      password: await bcrypt.hash('admin123', 10),
      role: 'MANAGER',
      isActive: true,
    });
    await usersRepo.save(admin);
    console.log('Admin user created: admin@ikservices.com.co / admin123');
  } else {
    console.log('Admin user already exists');
  }

  await dataSource.destroy();
}

seed().catch(console.error);
