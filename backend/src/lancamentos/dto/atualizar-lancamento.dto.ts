import { PartialType } from '@nestjs/swagger';
import { CriarLancamentoDto } from './criar-lancamento.dto';

// Mesmas regras de CriarLancamentoDto, todos os campos opcionais
export class AtualizarLancamentoDto extends PartialType(CriarLancamentoDto) {}
