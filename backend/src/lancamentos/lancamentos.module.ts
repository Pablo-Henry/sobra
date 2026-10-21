import { Module } from '@nestjs/common';
import { CategoriasModule } from '../categorias/categorias.module';
import { LancamentosController } from './lancamentos.controller';
import { LancamentosService } from './lancamentos.service';

@Module({
  imports: [CategoriasModule],
  controllers: [LancamentosController],
  providers: [LancamentosService],
})
export class LancamentosModule {}
