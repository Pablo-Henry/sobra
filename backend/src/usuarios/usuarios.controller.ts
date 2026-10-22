import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsuarioAtual } from '../comum/decorators/usuario-atual.decorator';
import { ErroDto } from '../comum/swagger/erro.dto';
import { UsuariosService } from './usuarios.service';
import { AtualizarUsuarioDto } from './dto/atualizar-usuario.dto';
import { RespostaUsuarioDto } from './dto/resposta-usuario.dto';

@ApiTags('Usuários')
@ApiBearerAuth()
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('eu')
  @ApiOperation({ summary: 'Ver meu perfil' })
  @ApiResponse({ status: 200, description: 'Perfil do usuário logado', type: RespostaUsuarioDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  buscarPerfil(@UsuarioAtual() usuarioId: string) {
    return this.usuariosService.buscarPerfil(usuarioId);
  }

  @Patch('eu')
  @ApiOperation({ summary: 'Atualizar meu perfil' })
  @ApiResponse({ status: 200, description: 'Perfil atualizado', type: RespostaUsuarioDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  atualizarPerfil(@UsuarioAtual() usuarioId: string, @Body() dados: AtualizarUsuarioDto) {
    return this.usuariosService.atualizarPerfil(usuarioId, dados);
  }
}
