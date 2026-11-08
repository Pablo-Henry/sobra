import { Module } from '@nestjs/common';
import { ResumosModule } from '../resumos/resumos.module';
import { MetasController } from './metas.controller';
import { MetasService } from './metas.service';

@Module({
  imports: [ResumosModule],
  controllers: [MetasController],
  providers: [MetasService],
})
export class MetasModule {}
