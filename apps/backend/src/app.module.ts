import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ClientsModule } from './modules/clients/clients.module';
import { ProcessesModule } from './modules/processes/processes.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { ActivitiesModule } from './modules/activities/activities.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { SettingsModule } from './modules/settings/settings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { CrcReportsModule } from './modules/crc-reports/crc-reports.module';
import { ParametersModule } from './modules/parameters/parameters.module';
import { ContractsModule } from './modules/contracts/contracts.module';
import { ConsultationsModule } from './modules/consultations/consultations.module';
import { AccompanimentsModule } from './modules/accompaniments/accompaniments.module';
import { CandidatesModule } from './modules/candidates/candidates.module';
import { ThirdPartiesModule } from './modules/third-parties/third-parties.module';
import { ElectronicInvoicesModule } from './modules/electronic-invoices/electronic-invoices.module';
import { ClientNotesModule } from './modules/client-notes/client-notes.module';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const socketPath = config.get<string>('INSTANCE_UNIX_SOCKET');
        return {
          type: 'postgres' as const,
          ...(socketPath
            ? { host: socketPath, extra: { socketPath } }
            : {
                host: config.get('DB_HOST', 'localhost'),
                port: config.get<number>('DB_PORT', 5432),
              }),
          username: config.get<string>('DB_USERNAME', 'ikservices'),
          password: config.get<string>('DB_PASSWORD', 'ikservices_dev'),
          database: config.get<string>('DB_DATABASE', 'ikservices_crm'),
          autoLoadEntities: true,
          synchronize: config.get<string>('NODE_ENV') !== 'production',
          ssl: config.get<string>('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
        };
      },
    }),
    AuthModule,
    UsersModule,
    ClientsModule,
    ProcessesModule,
    DocumentsModule,
    ActivitiesModule,
    NotificationsModule,
    AuditLogsModule,
    PermissionsModule,
    SettingsModule,
    PaymentsModule,
    CrcReportsModule,
    ParametersModule,
    ContractsModule,
    ConsultationsModule,
    AccompanimentsModule,
    CandidatesModule,
    ThirdPartiesModule,
    ElectronicInvoicesModule,
    ClientNotesModule,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
