import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ElectronicInvoiceEntity } from './entities/electronic-invoice.entity';
import { ElectronicInvoiceLineEntity } from './entities/electronic-invoice-line.entity';
import { ElectronicInvoicesService } from './electronic-invoices.service';
import { ElectronicInvoicesController } from './electronic-invoices.controller';
import { UblParserService } from './ubl-parser.service';
import { GmailIngestService } from './gmail-ingest.service';
import { DianPortalService } from './dian-portal.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ElectronicInvoiceEntity, ElectronicInvoiceLineEntity]),
  ],
  controllers: [ElectronicInvoicesController],
  providers: [ElectronicInvoicesService, UblParserService, GmailIngestService, DianPortalService],
  exports: [ElectronicInvoicesService],
})
export class ElectronicInvoicesModule {}
