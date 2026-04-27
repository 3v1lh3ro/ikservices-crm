import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CrcReportEntity } from './entities/crc-report.entity';
import { CrcNodeEntity } from './entities/crc-node.entity';
import { CrcLinkEntity } from './entities/crc-link.entity';
import { ClientEntity } from '../clients/entities/client.entity';
import { CrcReportsService } from './crc-reports.service';
import { CrcReportsController } from './crc-reports.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CrcReportEntity,
      CrcNodeEntity,
      CrcLinkEntity,
      ClientEntity,
    ]),
  ],
  controllers: [CrcReportsController],
  providers: [CrcReportsService],
  exports: [CrcReportsService],
})
export class CrcReportsModule {}
