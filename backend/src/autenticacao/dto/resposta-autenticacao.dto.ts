import { ApiProperty } from '@nestjs/swagger';
import { RespostaUsuarioDto } from '../../usuarios/dto/resposta-usuario.dto';

// Espelha o schema RespostaAutenticacao do openapi.yaml
export class RespostaAutenticacaoDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  tokenAcesso: string;

  @ApiProperty({ example: 3600, description: 'Segundos até expirar', type: 'integer' })
  expiraEm: number;

  @ApiProperty({ type: RespostaUsuarioDto })
  usuario: RespostaUsuarioDto;
}
