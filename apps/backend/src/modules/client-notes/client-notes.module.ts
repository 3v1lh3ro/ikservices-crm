import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientNoteEntity } from './entities/client-note.entity';
import { ClientNotesService } from './client-notes.service';
import { ClientNotesController } from './client-notes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ClientNoteEntity])],
  controllers: [ClientNotesController],
  providers: [ClientNotesService],
  exports: [ClientNotesService],
})
export class ClientNotesModule {}
