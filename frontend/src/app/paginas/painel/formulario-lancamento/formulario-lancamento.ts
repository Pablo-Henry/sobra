import { Component, effect, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { NgxMaskDirective } from 'ngx-mask';
import { LucideAngularModule, X } from 'lucide-angular';
import { CategoriasService } from '../../../nucleo/servicos/categorias.service';
import { LancamentosService } from '../../../nucleo/servicos/lancamentos.service';
import { ConfirmacaoService, OpcoesConfirmacao } from '../../../nucleo/servicos/confirmacao.service';
import { AtualizarLancamentoDto, Categoria, CriarLancamentoDto, ErroApi, Lancamento, TipoLancamento } from '../../../nucleo/modelos';
import { MENSAGENS, formatarMensagem } from '../../../nucleo/mensagens';
import { centavosParaReais, formatarBrl, reaisParaCentavos } from '../../../compartilhado/utilitarios/dinheiro';
import { textoLivreValidador } from '../../../compartilhado/validadores/texto-livre.validador';
import { dataLancamentoValidador } from '../../../compartilhado/validadores/data-lancamento.validador';
import { CampoErro } from '../../../compartilhado/componentes/campo-erro/campo-erro';

export interface LancamentoSalvo {
  lancamento: Lancamento;
  criado: boolean;
}

// Modal (dialog nativo) de criar/editar lançamento. O Painel abre com abrirParaCriar/abrirParaEditar.
@Component({
  selector: 'app-formulario-lancamento',
  imports: [ReactiveFormsModule, NgxMaskDirective, LucideAngularModule, CampoErro],
  templateUrl: './formulario-lancamento.html',
  styleUrl: './formulario-lancamento.css',
})
export class FormularioLancamento {
  private readonly categoriasService = inject(CategoriasService);
  private readonly lancamentosService = inject(LancamentosService);
  private readonly confirmacao = inject(ConfirmacaoService);

  private readonly elementoDialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly iconeFechar = X;
  protected readonly aberto = signal(false);
  protected readonly lancamentoEmEdicao = signal<Lancamento | null>(null);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly estadoCategorias = signal<'carregando' | 'pronto' | 'erro'>('pronto');
  protected readonly enviando = signal(false);

  // Mês/ano que o Painel estava mostrando quando o modal de criação foi aberto.
  // É o período em que o lançamento vai nascer (não depende mais da data da compra).
  private mesAoAbrir = 0;
  private anoAoAbrir = 0;

  readonly salvo = output<LancamentoSalvo>();

  protected readonly mensagensDescricao = {
    required: MENSAGENS.campos.obrigatorio,
    textoLivre: MENSAGENS.campos.descricao,
  };
  protected readonly mensagensValor = {
    required: MENSAGENS.campos.obrigatorio,
    min: MENSAGENS.campos.valor,
    max: MENSAGENS.campos.valor,
  };
  protected readonly mensagensData = {
    dataLancamento: MENSAGENS.campos.dataLancamento,
  };
  protected readonly mensagensCategoria = {
    required: MENSAGENS.campos.categoria,
  };

  protected readonly formulario = new FormGroup({
    tipo: new FormControl<TipoLancamento>('SAIDA', { nonNullable: true, validators: [Validators.required] }),
    descricao: new FormControl('', { nonNullable: true, validators: [Validators.required, textoLivreValidador(2, 100)] }),
    valor: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01), Validators.max(10000000)],
    }),
    data: new FormControl('', { nonNullable: true, validators: [dataLancamentoValidador] }),
    categoriaId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    effect(() => {
      const dialogo = this.elementoDialogo().nativeElement;
      if (this.aberto()) {
        if (!dialogo.open) {
          dialogo.showModal();
        }
      } else if (dialogo.open) {
        dialogo.close();
      }
    });
  }

  // Disparado quando a pessoa troca o tipo dentro do próprio modal: recarrega as categorias
  // do novo tipo e limpa a categoria escolhida, porque ela pode não valer mais.
  protected aoMudarTipo(tipo: TipoLancamento): void {
    this.formulario.controls.categoriaId.setValue('');
    this.carregarCategorias(tipo);
  }

  // Abre o modal já marcado com o tipo do toggle ativo no Painel.
  // O lançamento nasce pertencendo ao mês/ano que o Painel está mostrando.
  abrirParaCriar(tipo: TipoLancamento, mesVisualizado: number, anoVisualizado: number): void {
    this.lancamentoEmEdicao.set(null);
    this.mesAoAbrir = mesVisualizado;
    this.anoAoAbrir = anoVisualizado;
    this.formulario.reset({
      tipo,
      descricao: '',
      valor: null,
      data: '',
      categoriaId: '',
    });
    this.carregarCategorias(tipo);
    this.aberto.set(true);
  }

  abrirParaEditar(lancamento: Lancamento): void {
    this.lancamentoEmEdicao.set(lancamento);
    let dataFormulario = '';
    if (lancamento.data) {
      dataFormulario = lancamento.data;
    }
    this.formulario.reset({
      tipo: lancamento.tipo,
      descricao: lancamento.descricao,
      valor: centavosParaReais(lancamento.valorEmCentavos),
      data: dataFormulario,
      categoriaId: lancamento.categoria.id,
    });
    this.carregarCategorias(lancamento.tipo);
    this.aberto.set(true);
  }

  // Esc dispara o evento nativo "cancel" do <dialog>: intercepta para pedir confirmação.
  protected aoCancelarNativo(evento: Event): void {
    evento.preventDefault();
    this.pedirFechamento();
  }

  protected async pedirFechamento(): Promise<void> {
    if (!this.formulario.dirty) {
      this.aberto.set(false);
      return;
    }
    const confirmado = await this.confirmarComDialogoFechado({
      titulo: 'Descartar alterações?',
      mensagem: 'As informações que você preencheu serão perdidas.',
      textoBotao: 'Descartar',
    });
    if (confirmado) {
      this.aberto.set(false);
    }
  }

  // O <dialog> nativo vive na "top layer" do navegador, por cima de qualquer outro elemento.
  // Por isso fechamos o modal antes de abrir a confirmação do SweetAlert2, senão ela ficaria escondida atrás dele.
  private async confirmarComDialogoFechado(opcoes: OpcoesConfirmacao): Promise<boolean> {
    const dialogo = this.elementoDialogo().nativeElement;
    dialogo.close();
    const confirmado = await this.confirmacao.confirmar(opcoes);
    if (!confirmado) {
      dialogo.showModal();
    }
    return confirmado;
  }

  protected async salvar(): Promise<void> {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valores = this.formulario.getRawValue();
    const descricao = valores.descricao.trim();
    const valorEmCentavos = reaisParaCentavos(Number(valores.valor));
    let confirmado = false;
    if (this.lancamentoEmEdicao()) {
      confirmado = await this.confirmarComDialogoFechado({
        titulo: 'Salvar alterações?',
        mensagem: `O lançamento "${descricao}" será atualizado.`,
        textoBotao: 'Salvar alterações',
      });
    } else {
      let nomeTipo = 'saída';
      if (valores.tipo === 'ENTRADA') {
        nomeTipo = 'entrada';
      }
      // Só menciona o dia na frase de confirmação quando a data da compra foi preenchida.
      let trechoData = '';
      if (valores.data) {
        trechoData = ` no dia ${this.formatarData(valores.data)}`;
      }
      confirmado = await this.confirmarComDialogoFechado({
        titulo: `Registrar ${nomeTipo}?`,
        mensagem: `${descricao} · ${formatarBrl(valorEmCentavos)} em ${this.nomeCategoria(valores.categoriaId)}${trechoData}.`,
        textoBotao: 'Registrar',
      });
    }
    if (!confirmado) {
      return;
    }
    const lancamentoAtual = this.lancamentoEmEdicao();
    if (lancamentoAtual) {
      this.enviarEdicao(lancamentoAtual.id, this.montarDadosEdicao());
    } else {
      this.enviarCriacao(this.montarDadosCriacao());
    }
  }

  private enviarCriacao(dados: CriarLancamentoDto): void {
    this.enviando.set(true);
    this.lancamentosService.criar(dados).subscribe({
      next: (lancamento) => {
        this.enviando.set(false);
        this.aberto.set(false);
        this.salvo.emit({ lancamento, criado: true });
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);
        this.aplicarErrosDaApi(erro);
        // A confirmação já fechou o <dialog>; se a API falhar, reabre para a pessoa tentar de novo.
        this.elementoDialogo().nativeElement.showModal();
      },
    });
  }

  private enviarEdicao(id: string, dados: AtualizarLancamentoDto): void {
    this.enviando.set(true);
    this.lancamentosService.atualizar(id, dados).subscribe({
      next: (lancamento) => {
        this.enviando.set(false);
        this.aberto.set(false);
        this.salvo.emit({ lancamento, criado: false });
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);
        this.aplicarErrosDaApi(erro);
        // A confirmação já fechou o <dialog>; se a API falhar, reabre para a pessoa tentar de novo.
        this.elementoDialogo().nativeElement.showModal();
      },
    });
  }

  // Mesmo padrão usado em Cadastro: transforma erro.error.erros[] em erro de campo, para o
  // <app-campo-erro> destacar o campo certo (ex: categoria de outro tipo numa condição de corrida).
  private aplicarErrosDaApi(erro: HttpErrorResponse): void {
    const corpo = erro.error as ErroApi | undefined;
    if (!corpo?.erros) {
      return;
    }
    const mapaCampos: Record<string, AbstractControl> = {
      tipo: this.formulario.controls.tipo,
      descricao: this.formulario.controls.descricao,
      valorEmCentavos: this.formulario.controls.valor,
      data: this.formulario.controls.data,
      categoriaId: this.formulario.controls.categoriaId,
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

  private montarDadosCriacao(): CriarLancamentoDto {
    const valores = this.formulario.getRawValue();
    const dados: CriarLancamentoDto = {
      tipo: valores.tipo,
      descricao: valores.descricao.trim(),
      valorEmCentavos: reaisParaCentavos(Number(valores.valor)),
      mes: this.mesAoAbrir,
      ano: this.anoAoAbrir,
      categoriaId: valores.categoriaId,
    };
    if (valores.data) {
      dados.data = valores.data;
    }
    return dados;
  }

  // mes/ano não entram aqui: são imutáveis depois que o lançamento é criado.
  // Se a pessoa apagar a data preenchida, não manda a chave (o back-end ainda não
  // sabe "limpar" a data via PATCH, então isso equivale a não alterá-la).
  private montarDadosEdicao(): AtualizarLancamentoDto {
    const valores = this.formulario.getRawValue();
    const dados: AtualizarLancamentoDto = {
      tipo: valores.tipo,
      descricao: valores.descricao.trim(),
      valorEmCentavos: reaisParaCentavos(Number(valores.valor)),
      categoriaId: valores.categoriaId,
    };
    if (valores.data) {
      dados.data = valores.data;
    }
    return dados;
  }

  private nomeCategoria(categoriaId: string): string {
    const categoria = this.categorias().find((item) => item.id === categoriaId);
    if (!categoria) {
      return '';
    }
    return categoria.nome;
  }

  private formatarData(data: string): string {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  private carregarCategorias(tipo: TipoLancamento): void {
    this.estadoCategorias.set('carregando');
    this.categoriasService.listar(tipo).subscribe({
      next: (categorias) => {
        this.categorias.set(categorias);
        this.estadoCategorias.set('pronto');
      },
      error: () => {
        this.estadoCategorias.set('erro');
      },
    });
  }
}
