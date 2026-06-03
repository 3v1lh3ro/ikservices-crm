import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SettingEntity } from './settings.entity';
import { SettingsService } from './settings.service';
import { MasterPasswordService } from './master-password.service';
import { MasterPasswordController } from './master-password.controller';
import { UsersModule } from '../users/users.module';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([SettingEntity]),
    UsersModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET', 'dev-secret-change-me'),
      }),
    }),
  ],
  controllers: [MasterPasswordController],
  providers: [SettingsService, MasterPasswordService],
  exports: [SettingsService, MasterPasswordService],
})
export class SettingsModule {}
