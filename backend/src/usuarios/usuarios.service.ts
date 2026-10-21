import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ExcecaoApi } from '../comum/excecao-api';
import { AutenticacaoService } from '../autenticacao/autenticacao.service';
import { Prisma } from '../generated/prisma/client';
import { mapearUsuario } from './usuario.mapeador';
import { AtualizarUsuarioDto } from './dto/atualizar-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly autenticacaoService: AutenticacaoService,
  ) {}

  async buscarPerfil(usuarioId: string) {
    const usuario = await this.prisma.usuario.findUnique({ where: { id: usuarioId } });
    if (!usuario) {
      throw new ExcecaoApi(404, 'NAO_ENCONTRADO');
    }
    return mapearUsuario(usuario);
  }

  async atualizarPerfil(usuarioId: string, dados: AtualizarUsuarioDto) {
    this.autenticacaoService.validarIdadeETelefone(dados.dataNascimento, dados.telefone);
    const novosDados: Prisma.UsuarioUpdateInput = {};
    if (dados.nome !== undefined) {
      novosDados.nome = dados.nome;
    }
    if (dados.dataNascimento !== undefined) {
      novosDados.dataNascimento = new Date(dados.dataNascimento);
    }
    if (dados.telefone !== undefined) {
      novosDados.telefone = dados.telefone;
    }
    if (dados.salarioEmCentavos !== undefined) {
      novosDados.salarioEmCentavos = dados.salarioEmCentavos;
    }
    const usuario = await this.prisma.usuario.update({ where: { id: usuarioId }, data: novosDados });
    return mapearUsuario(usuario);
  }
}
