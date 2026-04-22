import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcessEntity } from './entities/process.entity';
import { ProcessStageEntity } from './entities/process-stage.entity';
import { ClientEntity } from '../clients/entities/client.entity';
import { ProcessesService } from './processes.service';
import { ProcessesController } from './processes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProcessEntity, ProcessStageEntity, ClientEntity])],
  controllers: [ProcessesController],
  providers: [ProcessesService],
  exports: [ProcessesService],
})
export class ProcessesModule {}
