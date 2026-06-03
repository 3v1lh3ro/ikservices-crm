import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccompanimentEntity } from './entities/accompaniment.entity';
import { AccompanimentsService } from './accompaniments.service';
import { AccompanimentsController } from './accompaniments.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AccompanimentEntity])],
  controllers: [AccompanimentsController],
  providers: [AccompanimentsService],
  exports: [AccompanimentsService],
})
export class AccompanimentsModule {}
