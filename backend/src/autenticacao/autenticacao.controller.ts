import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Publica } from '../comum/decorators/publica.decorator';
import { ErroDto } from '../comum/swagger/erro.dto';
import { AutenticacaoService } from './autenticacao.service';
import { CadastroDto } from './dto/cadastro.dto';
import { EntrarDto } from './dto/entrar.dto';
import { RespostaAutenticacaoDto } from './dto/resposta-autenticacao.dto';

@ApiTags('Autenticação')
@Publica()
@UseGuards(ThrottlerGuard)
@Controller('auth')
export class AutenticacaoController {
  constructor(private readonly autenticacaoService: AutenticacaoService) {}

  @Post('cadastro')
  @ApiOperation({ summary: 'Cadastrar novo usuário' })
  @ApiResponse({ status: 201, description: 'Conta criada', type: RespostaAutenticacaoDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 409, description: 'E-mail ou CPF já cadastrado', type: ErroDto })
  @ApiResponse({ status: 429, description: 'Muitas tentativas', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  cadastrar(@Body() dados: CadastroDto) {
    return this.autenticacaoService.cadastrar(dados);
  }

  @Post('entrar')
  @HttpCode(200)
  @ApiOperation({ summary: 'Entrar (login)' })
  @ApiResponse({ status: 200, description: 'Login realizado', type: RespostaAutenticacaoDto })
  @ApiResponse({ status: 401, description: 'E-mail ou senha inválidos', type: ErroDto })
  @ApiResponse({ status: 429, description: 'Muitas tentativas', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  entrar(@Body() dados: EntrarDto) {
    return this.autenticacaoService.entrar(dados);
  }
}
