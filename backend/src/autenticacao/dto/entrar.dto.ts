import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';

export class EntrarDto {
  @ApiProperty({ example: 'maria@exemplo.com' })
  @Transform(({ value }) => {
    if (typeof value !== 'string') { return value; }
    return value.trim().toLowerCase();
  })
  @IsNotEmpty({ message: MENSAGENS_CAMPO.obrigatorio })
  email: string;

  @ApiProperty({ example: 'Sobra@2026' })
  @IsString({ message: MENSAGENS_CAMPO.obrigatorio })
  @IsNotEmpty({ message: MENSAGENS_CAMPO.obrigatorio })
  senha: string;
}
