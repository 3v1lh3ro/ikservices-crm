import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleEntity } from './entities/role.entity';
import { AreaEntity } from './entities/area.entity';
import { RolesService } from './roles.service';
import { AreasService } from './areas.service';
import { ParametersController } from './parameters.controller';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([RoleEntity, AreaEntity])],
  controllers: [ParametersController],
  providers: [RolesService, AreasService],
  exports: [RolesService, AreasService],
})
export class ParametersModule {}
