import { Module } from '@nestjs/common';
import { ResumosController } from './resumos.controller';
import { ResumosService } from './resumos.service';

@Module({
  controllers: [ResumosController],
  providers: [ResumosService],
  exports: [ResumosService],
})
export class ResumosModule {}
