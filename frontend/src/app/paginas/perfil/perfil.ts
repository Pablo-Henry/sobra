import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';
import { NgxMaskDirective } from 'ngx-mask';
import { CircleAlert, LogOut, LucideAngularModule, Tags, Trash2 } from 'lucide-angular';
import { UsuariosService } from '../../nucleo/servicos/usuarios.service';
import { CategoriasService } from '../../nucleo/servicos/categorias.service';
import { ConfirmacaoService } from '../../nucleo/servicos/confirmacao.service';
import { NotificacaoService } from '../../nucleo/servicos/notificacao.service';
import { AutenticacaoService } from '../../nucleo/servicos/autenticacao.service';
import { Categoria, ErroApi, TipoLancamento, Usuario } from '../../nucleo/modelos';
import { MENSAGENS, formatarMensagem } from '../../nucleo/mensagens';
import { formatarBrl, reaisParaCentavos } from '../../compartilhado/utilitarios/dinheiro';
import { calcularValorSugerido } from '../../compartilhado/utilitarios/situacao-sobra';
import { mascararCpf } from '../../compartilhado/utilitarios/mascarar-cpf';
import { ICONES_CATEGORIA_PROPRIA, obterIconeCategoria } from '../../compartilhado/utilitarios/icone-categoria';
import { nomeValidador } from '../../compartilhado/validadores/nome.validador';
import { idadeValidador } from '../../compartilhado/validadores/idade.validador';
import { telefoneValidador } from '../../compartilhado/validadores/telefone.validador';
import { textoLivreValidador } from '../../compartilhado/validadores/texto-livre.validador';
import { IdadePipe } from '../../compartilhado/pipes/idade.pipe';
import { CampoErro } from '../../compartilhado/componentes/campo-erro/campo-erro';
import { EstadoVazio } from '../../compartilhado/componentes/estado-vazio/estado-vazio';

type EstadoBloco = 'carregando' | 'pronto' | 'erro';

const ICONE_PADRAO = ICONES_CATEGORIA_PROPRIA[0].valor;

// Perfil: dados editáveis, dados só leitura (e-mail/CPF), categorias próprias e sair.
@Component({
  selector: 'app-perfil',
  imports: [ReactiveFormsModule, NgxMaskDirective, LucideAngularModule, IdadePipe, CampoErro, EstadoVazio],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil {
  private readonly usuariosService = inject(UsuariosService);
  private readonly categoriasService = inject(CategoriasService);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly autenticacao = inject(AutenticacaoService);

  protected readonly iconeSair = LogOut;
  protected readonly iconeExcluir = Trash2;
  protected readonly iconeErro = CircleAlert;
  protected readonly iconeCategoriasVazias = Tags;

  protected readonly iconesDisponiveis = ICONES_CATEGORIA_PROPRIA;
  protected obterIcone = obterIconeCategoria;

  protected readonly usuarioCarregado = signal<Usuario | null>(null);
  protected readonly estadoPerfil = signal<EstadoBloco>('carregando');
  protected readonly enviando = signal(false);

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly estadoCategorias = signal<EstadoBloco>('carregando');
  protected readonly enviandoCategoria = signal(false);

  // Espelham o valor dos campos em signals, porque o app roda sem zone.js e o
  // template não percebe mudanças em FormControl.value sozinho.
  private readonly dataNascimentoDigitada = signal<string | null>(null);
  private readonly salarioDigitado = signal<number | string | null>(null);

  protected readonly cpfMascarado = computed(() => {
    const usuario = this.usuarioCarregado();
    if (!usuario) {
      return '';
    }
    return mascararCpf(usuario.cpf);
  });

  protected readonly dataNascimentoAtual = computed(() => this.dataNascimentoDigitada());

  protected readonly textoSugestao30 = computed(() => {
    const valorDigitado = Number(this.salarioDigitado());
    if (!valorDigitado || isNaN(valorDigitado)) {
      return '';
    }
    const centavos = reaisParaCentavos(valorDigitado);
    const sugerido = calcularValorSugerido(centavos);
    return `Nova sugestão de guardar: ${formatarBrl(sugerido)}`;
  });

  protected readonly categoriasEntradas = computed(() =>
    this.categorias().filter((categoria) => !categoria.padrao && categoria.tipo === 'ENTRADA'),
  );
  protected readonly categoriasSaidas = computed(() =>
    this.categorias().filter((categoria) => !categoria.padrao && categoria.tipo === 'SAIDA'),
  );
  protected readonly temCategoriaPropria = computed(
    () => this.categoriasEntradas().length > 0 || this.categoriasSaidas().length > 0,
  );

  protected readonly mensagensNome = {
    required: MENSAGENS.campos.obrigatorio,
    nome: MENSAGENS.campos.nome,
  };
  protected readonly mensagensDataNascimento = {
    required: MENSAGENS.campos.obrigatorio,
    idade: MENSAGENS.campos.dataNascimento,
  };
  protected readonly mensagensTelefone = {
    required: MENSAGENS.campos.obrigatorio,
    telefone: MENSAGENS.campos.telefone,
  };
  protected readonly mensagensSalario = {
    required: MENSAGENS.campos.obrigatorio,
    min: MENSAGENS.campos.salario,
    max: MENSAGENS.campos.salario,
  };
  protected readonly mensagensNomeCategoria = {
    required: MENSAGENS.campos.obrigatorio,
    textoLivre: MENSAGENS.campos.nomeCategoria,
  };

  protected readonly formulario = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, nomeValidador] }),
    dataNascimento: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, idadeValidador(16, 120)],
    }),
    telefone: new FormControl('', { nonNullable: true, validators: [Validators.required, telefoneValidador] }),
    salario: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01), Validators.max(1000000)],
    }),
  });

  protected readonly formularioCategoria = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, textoLivreValidador(2, 40)] }),
    tipo: new FormControl<TipoLancamento>('SAIDA', { nonNullable: true, validators: [Validators.required] }),
    icone: new FormControl(ICONE_PADRAO, { nonNullable: true, validators: [Validators.required] }),
  });

  constructor(titulo: Title) {
    titulo.setTitle('Sobra · Perfil');
    this.formulario.controls.dataNascimento.valueChanges.subscribe((valor) => this.dataNascimentoDigitada.set(valor));
    this.formulario.controls.salario.valueChanges.subscribe((valor) => this.salarioDigitado.set(valor));
    this.observarLimpezaDeErroApi(this.formulario.controls.nome);
    this.observarLimpezaDeErroApi(this.formulario.controls.dataNascimento);
    this.observarLimpezaDeErroApi(this.formulario.controls.telefone);
    this.observarLimpezaDeErroApi(this.formulario.controls.salario);
    this.carregarPerfil();
    this.carregarCategorias();
  }

  protected tentarNovamentePerfil(): void {
    this.carregarPerfil();
  }

  protected tentarNovamenteCategorias(): void {
    this.carregarCategorias();
  }

  protected async salvar(): Promise<void> {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const usuarioAtual = this.usuarioCarregado();
    if (!usuarioAtual) {
      return;
    }
    const valores = this.formulario.getRawValue();
    const novoSalarioEmCentavos = reaisParaCentavos(Number(valores.salario));
    const salarioMudou = novoSalarioEmCentavos !== usuarioAtual.salarioEmCentavos;

    let confirmado: boolean;
    if (salarioMudou) {
      const valor30 = formatarBrl(calcularValorSugerido(novoSalarioEmCentavos));
      confirmado = await this.confirmacao.confirmar({
        titulo: 'Atualizar salário?',
        mensagem: `Novo salário: ${formatarBrl(novoSalarioEmCentavos)}. Sua sugestão de guardar passa a ser ${valor30} por mês.`,
        textoBotao: 'Atualizar',
      });
    } else {
      confirmado = await this.confirmacao.confirmar({
        titulo: 'Salvar seus dados?',
        mensagem: 'Suas informações de perfil serão atualizadas.',
        textoBotao: 'Salvar',
      });
    }
    if (!confirmado) {
      return;
    }

    this.enviando.set(true);
    this.usuariosService
      .atualizarPerfil({
        nome: valores.nome,
        dataNascimento: valores.dataNascimento,
        telefone: valores.telefone,
        salarioEmCentavos: novoSalarioEmCentavos,
      })
      .subscribe({
        next: (resposta) => {
          this.enviando.set(false);
          this.aplicarRespostaDoPerfil(resposta);
          this.autenticacao.atualizarUsuario(resposta);
          this.formulario.markAsPristine();
          if (salarioMudou) {
            const valor30 = formatarBrl(calcularValorSugerido(resposta.salarioEmCentavos));
            this.notificacao.sucesso(formatarMensagem(MENSAGENS.sucesso.alterarSalario, { valor30 }));
          } else {
            this.notificacao.sucesso(MENSAGENS.sucesso.atualizarPerfil);
          }
        },
        error: (erro: HttpErrorResponse) => {
          this.enviando.set(false);
          this.aplicarErrosDaApi(erro);
        },
      });
  }

  protected async criarCategoria(): Promise<void> {
    if (this.formularioCategoria.invalid) {
      this.formularioCategoria.markAllAsTouched();
      return;
    }
    const valores = this.formularioCategoria.getRawValue();
    const nome = valores.nome.trim();
    let rotuloTipo = 'saídas';
    if (valores.tipo === 'ENTRADA') {
      rotuloTipo = 'entradas';
    }
    const confirmado = await this.confirmacao.confirmar({
      titulo: 'Criar categoria?',
      mensagem: `"${nome}" será adicionada às suas ${rotuloTipo}.`,
      textoBotao: 'Criar',
    });
    if (!confirmado) {
      return;
    }
    this.enviandoCategoria.set(true);
    this.categoriasService.criar({ nome, tipo: valores.tipo, icone: valores.icone }).subscribe({
      next: (categoria) => {
        this.enviandoCategoria.set(false);
        this.categorias.update((lista) => [...lista, categoria]);
        this.formularioCategoria.reset({ nome: '', tipo: 'SAIDA', icone: ICONE_PADRAO });
        this.notificacao.sucesso(formatarMensagem(MENSAGENS.sucesso.criarCategoria, { nome: categoria.nome }));
      },
      error: () => {
        this.enviandoCategoria.set(false);
      },
    });
  }

  protected async excluirCategoria(categoria: Categoria): Promise<void> {
    const confirmado = await this.confirmacao.confirmar({
      titulo: 'Excluir categoria?',
      mensagem: `"${categoria.nome}" será removida.`,
      textoBotao: 'Excluir',
      destrutiva: true,
    });
    if (!confirmado) {
      return;
    }
    this.categoriasService.excluir(categoria.id).subscribe({
      next: () => {
        this.categorias.update((lista) => lista.filter((item) => item.id !== categoria.id));
        this.notificacao.sucesso(MENSAGENS.sucesso.excluirCategoria);
      },
    });
  }

  protected async sair(): Promise<void> {
    const confirmado = await this.confirmacao.confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Você precisará entrar de novo para ver suas finanças.',
      textoBotao: 'Sair',
    });
    if (!confirmado) {
      return;
    }
    this.autenticacao.sair();
    this.notificacao.sucesso(MENSAGENS.sucesso.sair);
  }

  private carregarPerfil(): void {
    this.estadoPerfil.set('carregando');
    this.usuariosService.obterPerfil().subscribe({
      next: (usuario) => {
        this.aplicarRespostaDoPerfil(usuario);
        this.estadoPerfil.set('pronto');
      },
      error: () => this.estadoPerfil.set('erro'),
    });
  }

  private carregarCategorias(): void {
    this.estadoCategorias.set('carregando');
    this.categoriasService.listar().subscribe({
      next: (lista) => {
        this.categorias.set(lista);
        this.estadoCategorias.set('pronto');
      },
      error: () => this.estadoCategorias.set('erro'),
    });
  }

  private aplicarRespostaDoPerfil(usuario: Usuario): void {
    this.usuarioCarregado.set(usuario);
    this.formulario.reset({
      nome: usuario.nome,
      dataNascimento: usuario.dataNascimento.substring(0, 10),
      telefone: usuario.telefone,
      salario: usuario.salarioEmCentavos / 100,
    });
  }

  // Mesmo padrão usado em Cadastro: transforma erro.error.erros[] em erro de campo.
  private aplicarErrosDaApi(erro: HttpErrorResponse): void {
    const corpo = erro.error as ErroApi | undefined;
    if (!corpo?.erros) {
      return;
    }
    const mapaCampos: Record<string, AbstractControl> = {
      nome: this.formulario.controls.nome,
      dataNascimento: this.formulario.controls.dataNascimento,
      telefone: this.formulario.controls.telefone,
      salarioEmCentavos: this.formulario.controls.salario,
    };
    for (const itemErro of corpo.erros) {
      const controle = mapaCampos[itemErro.campo];
      if (!controle) {
        continue;
      }
      controle.setErrors({ ...controle.errors, api: itemErro.mensagem });
      controle.markAsTouched();
    }
  }

  // Limpa o erro vindo da API assim que o usuário mexe de novo no campo.
  private observarLimpezaDeErroApi(controle: AbstractControl): void {
    controle.valueChanges.subscribe(() => {
      if (!controle.hasError('api')) {
        return;
      }
      const errosRestantes = { ...controle.errors };
      delete errosRestantes['api'];
      if (Object.keys(errosRestantes).length === 0) {
        controle.setErrors(null);
      } else {
        controle.setErrors(errosRestantes);
      }
    });
  }
}
