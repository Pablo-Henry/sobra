import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { ExcecaoApi } from '../comum/excecao-api';
import { MENSAGENS_CAMPO } from '../comum/mensagens';
import { calcularIdade } from '../comum/utilitarios/datas';
import { telefoneValido } from '../comum/validadores/regras';
import { mapearUsuario } from '../usuarios/usuario.mapeador';
import { Prisma, Usuario } from '../generated/prisma/client';
import { CadastroDto } from './dto/cadastro.dto';
import { EntrarDto } from './dto/entrar.dto';

const CUSTO_BCRYPT = 10;

@Injectable()
export class AutenticacaoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async cadastrar(dados: CadastroDto) {
    this.validarIdadeETelefone(dados.dataNascimento, dados.telefone);
    await this.garantirEmailECpfLivres(dados.email, dados.cpf);

    const senhaHash = await bcrypt.hash(dados.senha, CUSTO_BCRYPT);
    let usuario: Usuario;
    try {
      usuario = await this.prisma.usuario.create({
        data: {
          nome: dados.nome,
          dataNascimento: new Date(dados.dataNascimento),
          email: dados.email,
          telefone: dados.telefone,
          cpf: dados.cpf,
          salarioEmCentavos: dados.salarioEmCentavos,
          senhaHash: senhaHash,
        },
      });
    } catch (erro) {
      // A checagem prévia evita a maioria dos casos, mas não cobre a corrida
      // de dois cadastros simultâneos com o mesmo e-mail/CPF
      throw await this.traduzirErroDeCadastroDuplicado(erro, dados.email);
    }
    return this.montarRespostaComToken(usuario);
  }

  async entrar(dados: EntrarDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email: dados.email } });
    if (!usuario) {
      throw new ExcecaoApi(401, 'CREDENCIAIS_INVALIDAS');
    }
    const senhaConfere = await bcrypt.compare(dados.senha, usuario.senhaHash);
    if (!senhaConfere) {
      throw new ExcecaoApi(401, 'CREDENCIAIS_INVALIDAS');
    }
    return this.montarRespostaComToken(usuario);
  }

  // Também usado pelo UsuariosService ao editar o perfil
  validarIdadeETelefone(dataNascimento: string | undefined, telefone: string | undefined) {
    if (dataNascimento !== undefined) {
      const nascimento = new Date(dataNascimento);
      const idade = calcularIdade(nascimento, new Date());
      if (nascimento > new Date() || idade < 16 || idade > 120) {
        throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
          { campo: 'dataNascimento', mensagem: MENSAGENS_CAMPO.dataNascimento },
        ]);
      }
    }
    if (telefone !== undefined && !telefoneValido(telefone)) {
      throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
        { campo: 'telefone', mensagem: MENSAGENS_CAMPO.telefone },
      ]);
    }
  }

  private async garantirEmailECpfLivres(email: string, cpf: string) {
    const comEmail = await this.prisma.usuario.findUnique({ where: { email } });
    if (comEmail) {
      throw new ExcecaoApi(409, 'EMAIL_JA_CADASTRADO');
    }
    const comCpf = await this.prisma.usuario.findUnique({ where: { cpf } });
    if (comCpf) {
      throw new ExcecaoApi(409, 'CPF_JA_CADASTRADO');
    }
  }

  // Converte a violação de unique do banco (corrida entre duas requisições) no erro certo.
  // Não dá pra confiar em erro.meta.target: com o driver adapter @prisma/adapter-pg ele não
  // vem como array de colunas, então refazemos a busca para descobrir qual campo colidiu.
  private async traduzirErroDeCadastroDuplicado(erro: unknown, email: string): Promise<unknown> {
    const ehViolacaoDeUnique = erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === 'P2002';
    if (!ehViolacaoDeUnique) {
      return erro;
    }
    const existeEmail = await this.prisma.usuario.findUnique({ where: { email } });
    if (existeEmail) {
      return new ExcecaoApi(409, 'EMAIL_JA_CADASTRADO');
    }
    // Usuario só tem id (uuid, nunca colide), email e cpf como unique. Se não foi o e-mail, foi o CPF
    return new ExcecaoApi(409, 'CPF_JA_CADASTRADO');
  }

  private async montarRespostaComToken(usuario: Usuario) {
    const expiraEm = Number(process.env.JWT_EXPIRACAO_SEGUNDOS) || 3600;
    const tokenAcesso = await this.jwt.signAsync(
      { sub: usuario.id, email: usuario.email },
      { expiresIn: expiraEm },
    );
    return { tokenAcesso, expiraEm, usuario: mapearUsuario(usuario) };
  }
}
