import { OmitType, PartialType } from '@nestjs/swagger';
import { CriarLancamentoDto } from './criar-lancamento.dto';

// Mesmas regras de CriarLancamentoDto, exceto mes/ano (imutáveis depois de criado); todos os campos restantes opcionais
export class AtualizarLancamentoDto extends PartialType(OmitType(CriarLancamentoDto, ['mes', 'ano'] as const)) {}
