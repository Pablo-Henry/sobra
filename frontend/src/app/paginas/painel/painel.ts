import { Component, computed, effect, ElementRef, inject, OnDestroy, signal, viewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { gsap } from 'gsap';
import { CircleAlert, PiggyBank, Plus, Target, TrendingDown, TrendingUp, LucideAngularModule } from 'lucide-angular';
import { ResumosService } from '../../nucleo/servicos/resumos.service';
import { LancamentosService } from '../../nucleo/servicos/lancamentos.service';
import { MetasService } from '../../nucleo/servicos/metas.service';
import { ConfirmacaoService } from '../../nucleo/servicos/confirmacao.service';
import { NotificacaoService } from '../../nucleo/servicos/notificacao.service';
import { AporteMetaResposta, Lancamento, Meta, PaginaLancamentos, ResumoMensal, TipoLancamento } from '../../nucleo/modelos';
import { MENSAGENS, formatarMensagem } from '../../nucleo/mensagens';
import { formatarBrl } from '../../compartilhado/utilitarios/dinheiro';
import {
  calcularClasseBarraGuarde30,
  calcularPercentualGuarde30,
  calcularTextoAlertaSobra,
  calcularTextoIncentivoSobra,
} from '../../compartilhado/utilitarios/guarde-30';
import { houveMetaAtingidaAgora } from '../../compartilhado/utilitarios/meta-atingida';
import { calcularTextoSugestaoMensalMeta } from '../../compartilhado/utilitarios/meta-sugestao';
import { obterTipoToastAporteMeta } from '../../compartilhado/utilitarios/aporte-meta';
import { obterRotuloBotaoValorGuardado, obterTipoToastValorGuardado } from '../../compartilhado/utilitarios/valor-guardado';
import { MoedaBrlPipe } from '../../compartilhado/pipes/moeda-brl.pipe';
import { CartaoResumo } from '../../compartilhado/componentes/cartao-resumo/cartao-resumo';
import { AnelProgresso } from '../../compartilhado/componentes/anel-progresso/anel-progresso';
import { SeletorMes, MesAno } from '../../compartilhado/componentes/seletor-mes/seletor-mes';
import { EstadoVazio } from '../../compartilhado/componentes/estado-vazio/estado-vazio';
import { ToggleSegmentado } from '../../compartilhado/componentes/toggle-segmentado/toggle-segmentado';
import { ListaLancamentos } from './lista-lancamentos/lista-lancamentos';
import { FormularioLancamento, LancamentoSalvo } from './formulario-lancamento/formulario-lancamento';
import { FormularioMeta } from './formulario-meta/formulario-meta';
import { FormularioAporteMeta } from './formulario-aporte-meta/formulario-aporte-meta';
import { FormularioRetiradaMeta } from './formulario-retirada-meta/formulario-retirada-meta';
import { FormularioValorGuardado } from './formulario-valor-guardado/formulario-valor-guardado';

type EstadoBloco = 'carregando' | 'pronto' | 'erro';
type EstadoListaBloco = 'carregando' | 'pronto' | 'vazio' | 'erro';
type EstadoMetaBloco = 'carregando' | 'pronto' | 'vazio' | 'erro';

const NOMES_MESES_MINUSCULOS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

// Painel: resumo do mês, sugestão de 30%, meta, lista de lançamentos e o modal de novo lançamento.
@Component({
  selector: 'app-painel',
  imports: [
    LucideAngularModule,
    MoedaBrlPipe,
    CartaoResumo,
    AnelProgresso,
    SeletorMes,
    EstadoVazio,
    ToggleSegmentado,
    ListaLancamentos,
    FormularioLancamento,
    FormularioMeta,
    FormularioAporteMeta,
    FormularioRetiradaMeta,
    FormularioValorGuardado,
  ],
  templateUrl: './painel.html',
  styleUrl: './painel.css',
})
export class Painel implements OnDestroy {
  private readonly resumosService = inject(ResumosService);
  private readonly lancamentosService = inject(LancamentosService);
  private readonly metasService = inject(MetasService);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly notificacao = inject(NotificacaoService);

  private readonly formularioLancamento = viewChild.required(FormularioLancamento);
  private readonly formularioMeta = viewChild.required(FormularioMeta);
  private readonly formularioAporteMeta = viewChild.required(FormularioAporteMeta);
  private readonly formularioRetiradaMeta = viewChild.required(FormularioRetiradaMeta);
  private readonly formularioValorGuardado = viewChild.required(FormularioValorGuardado);
  private readonly elementoAnelMeta = viewChild<ElementRef<HTMLElement>>('anelMeta');
  private readonly elementoCartoes = viewChild<ElementRef<HTMLElement>>('listaCartoes');

  protected readonly iconeEntrada = TrendingUp;
  protected readonly iconeSaida = TrendingDown;
  protected readonly iconeSobra = PiggyBank;
  protected readonly iconeGuarde30 = PiggyBank;
  protected readonly iconeMeta = Target;
  protected readonly iconeNovo = Plus;
  protected readonly iconeErro = CircleAlert;

  protected readonly opcoesToggle = [
    { valor: 'ENTRADA', rotulo: 'Entradas' },
    { valor: 'SAIDA', rotulo: 'Saídas' },
  ];

  protected readonly mesSelecionado = signal(new Date().getMonth() + 1);
  protected readonly anoSelecionado = signal(new Date().getFullYear());
  protected readonly tipoVisivel = signal<TipoLancamento>('SAIDA');

  protected readonly resumo = signal<ResumoMensal | null>(null);
  protected readonly estadoResumo = signal<EstadoBloco>('carregando');

  protected readonly pagina = signal<PaginaLancamentos | null>(null);
  protected readonly estadoLista = signal<EstadoListaBloco>('carregando');
  protected readonly carregandoMais = signal(false);

  protected readonly meta = signal<Meta | null>(null);
  protected readonly estadoMeta = signal<EstadoMetaBloco>('carregando');
  private ultimaMetaAtingida = false;

  protected readonly rotuloMesMinusculo = computed(() => NOMES_MESES_MINUSCULOS[this.mesSelecionado() - 1]);

  // A matemática de RN03/RN04/§10.4 mora em compartilhado/utilitarios/guarde-30.ts (funções
  // puras, testadas em guarde-30.spec.ts) — aqui só plugamos o resumo atual nelas.
  protected readonly percentualGuarde30 = computed(() => calcularPercentualGuarde30(this.resumo()));
  protected readonly classeBarraGuarde30 = computed(() => calcularClasseBarraGuarde30(this.resumo()));
  protected readonly textoAlertaSobra = computed(() => calcularTextoAlertaSobra(this.resumo()));
  protected readonly textoIncentivoSobra = computed(() => calcularTextoIncentivoSobra(this.resumo()));

  // Sugestão de quanto guardar por mês pra bater o prazo da meta (quando ela tiver um).
  protected readonly textoSugestaoMensalMeta = computed(() =>
    calcularTextoSugestaoMensalMeta(this.meta(), new Date()),
  );

  // "Registrar" na primeira vez, "Editar" quando já existe valor guardado registrado no mês.
  protected readonly rotuloBotaoValorGuardado = computed(() => {
    const resumoAtual = this.resumo();
    if (!resumoAtual) {
      return obterRotuloBotaoValorGuardado(0);
    }
    return obterRotuloBotaoValorGuardado(resumoAtual.valorGuardadoEmCentavos);
  });

  private contextoAnimacao?: gsap.Context;

  constructor(titulo: Title) {
    titulo.setTitle('Sobra · Painel');
    // Recarrega tudo sempre que o mês ou o toggle mudam (padrão Observer com signals).
    effect(() => {
      this.carregar(this.mesSelecionado(), this.anoSelecionado(), this.tipoVisivel());
    });
    effect((aoLimpar) => {
      const cartoes = this.elementoCartoes();
      if (!cartoes || this.estadoResumo() === 'carregando') {
        return;
      }
      this.animarEntradaCartoes(cartoes.nativeElement);
      aoLimpar(() => this.contextoAnimacao?.revert());
    });
  }

  protected aoMudarMes(novo: MesAno): void {
    this.mesSelecionado.set(novo.mes);
    this.anoSelecionado.set(novo.ano);
  }

  protected aoMudarToggle(valor: string): void {
    this.tipoVisivel.set(valor as TipoLancamento);
  }

  protected abrirNovoLancamento(): void {
    this.formularioLancamento().abrirParaCriar(this.tipoVisivel(), this.mesSelecionado(), this.anoSelecionado());
  }

  protected editarLancamento(lancamento: Lancamento): void {
    this.formularioLancamento().abrirParaEditar(lancamento);
  }

  protected async excluirLancamento(lancamento: Lancamento): Promise<void> {
    let nomeTipo = 'saída';
    if (lancamento.tipo === 'ENTRADA') {
      nomeTipo = 'entrada';
    }
    const confirmado = await this.confirmacao.confirmar({
      titulo: `Excluir ${nomeTipo}?`,
      mensagem: `"${lancamento.descricao}" de ${formatarBrl(lancamento.valorEmCentavos)} será removido.`,
      textoBotao: 'Excluir',
      destrutiva: true,
    });
    if (!confirmado) {
      return;
    }
    this.lancamentosService.excluir(lancamento.id).subscribe({
      next: () => {
        this.notificacao.sucesso(MENSAGENS.sucesso.excluirLancamento);
        this.carregarResumo(this.mesSelecionado(), this.anoSelecionado());
        this.carregarLista(this.mesSelecionado(), this.anoSelecionado(), this.tipoVisivel(), 1, false);
      },
    });
  }

  // Depois de criar/editar: recarrega o resumo e a lista, e mostra o toast certo.
  // O valor acumulado da meta não depende mais dos lançamentos (progresso é 100% manual, via aporte).
  protected aoSalvarLancamento(evento: LancamentoSalvo): void {
    this.carregarLista(this.mesSelecionado(), this.anoSelecionado(), this.tipoVisivel(), 1, false);
    if (!evento.criado) {
      this.notificacao.sucesso(MENSAGENS.sucesso.editarLancamento);
      this.carregarResumo(this.mesSelecionado(), this.anoSelecionado());
      return;
    }
    if (evento.lancamento.tipo === 'ENTRADA') {
      this.notificacao.sucesso(
        formatarMensagem(MENSAGENS.sucesso.criarEntrada, { valor: formatarBrl(evento.lancamento.valorEmCentavos) }),
      );
      this.carregarResumo(this.mesSelecionado(), this.anoSelecionado());
      return;
    }
    // O toast de saída precisa do total já recalculado pela API, por isso espera o resumo recarregar.
    this.resumosService.mensal(this.mesSelecionado(), this.anoSelecionado()).subscribe({
      next: (resumoAtualizado) => {
        this.resumo.set(resumoAtualizado);
        this.estadoResumo.set('pronto');
        this.notificacao.sucesso(
          formatarMensagem(MENSAGENS.sucesso.criarSaida, {
            valor: formatarBrl(evento.lancamento.valorEmCentavos),
            totalSaidas: formatarBrl(resumoAtualizado.totalSaidas),
          }),
        );
      },
      error: () => this.estadoResumo.set('erro'),
    });
  }

  protected carregarMaisLancamentos(): void {
    const paginaAtual = this.pagina();
    if (!paginaAtual || this.carregandoMais()) {
      return;
    }
    this.carregarLista(this.mesSelecionado(), this.anoSelecionado(), this.tipoVisivel(), paginaAtual.pagina + 1, true);
  }

  protected abrirCriarMeta(): void {
    this.formularioMeta().abrir(null);
  }

  protected abrirEditarMeta(): void {
    this.formularioMeta().abrir(this.meta());
  }

  protected aoSalvarMeta(metaSalva: Meta): void {
    this.notificacao.sucesso(formatarMensagem(MENSAGENS.sucesso.salvarMeta, { nome: metaSalva.nome }));
    this.aplicarMetaRecarregada(metaSalva);
  }

  protected abrirRegistrarValorGuardado(): void {
    const resumoAtual = this.resumo();
    if (!resumoAtual) {
      return;
    }
    this.formularioValorGuardado().abrir(resumoAtual);
  }

  // Compara a situação antes/depois para decidir o toast: celebração só quando a meta de 30%
  // acabou de ser batida agora, igual à ideia do aporte da meta (mas calculado aqui, pois a API
  // de /resumos/mensal/guardado não manda um "atingidaAgora" pronto.
  protected aoAtualizarValorGuardado(resumoAtualizado: ResumoMensal): void {
    const situacaoAntes = this.resumo()?.situacaoGuardado ?? 'ABAIXO_DA_META';
    this.resumo.set(resumoAtualizado);
    this.estadoResumo.set('pronto');
    if (obterTipoToastValorGuardado(situacaoAntes, resumoAtualizado.situacaoGuardado) === 'celebracao') {
      this.notificacao.sucesso(
        formatarMensagem(MENSAGENS.sucesso.metaDe30AtingidaManual, {
          valor: formatarBrl(resumoAtualizado.valorGuardadoEmCentavos),
        }),
      );
      return;
    }
    this.notificacao.sucesso(
      formatarMensagem(MENSAGENS.sucesso.registrarValorGuardado, {
        valor: formatarBrl(resumoAtualizado.valorGuardadoEmCentavos),
      }),
    );
  }

  protected abrirGuardarValorMeta(): void {
    const metaAtual = this.meta();
    if (!metaAtual) {
      return;
    }
    this.formularioAporteMeta().abrir(metaAtual);
  }

  // A API já diz se este aporte foi o que atingiu a meta agora (atingidaAgora), então
  // não precisamos comparar com o estado anterior aqui.
  protected aoAportarMeta(resposta: AporteMetaResposta): void {
    this.meta.set(resposta);
    this.estadoMeta.set('pronto');
    this.ultimaMetaAtingida = resposta.atingida;
    if (obterTipoToastAporteMeta(resposta.atingidaAgora) === 'celebracao') {
      this.notificacao.sucesso(formatarMensagem(MENSAGENS.sucesso.metaAtingida, { nome: resposta.nome }));
      this.animarMetaAtingida();
      return;
    }
    this.notificacao.sucesso(
      formatarMensagem(MENSAGENS.sucesso.guardarValorMeta, { valor: formatarBrl(resposta.valorAcumuladoEmCentavos) }),
    );
  }

  protected abrirRetirarValorMeta(): void {
    const metaAtual = this.meta();
    if (!metaAtual) {
      return;
    }
    this.formularioRetiradaMeta().abrir(metaAtual);
  }

  // Retirada nunca atinge a meta, então não precisa da lógica de celebração do aporte.
  protected aoRetirarMeta(resposta: AporteMetaResposta): void {
    this.meta.set(resposta);
    this.estadoMeta.set('pronto');
  }

  protected async removerMeta(): Promise<void> {
    const metaAtual = this.meta();
    if (!metaAtual) {
      return;
    }
    const confirmado = await this.confirmacao.confirmar({
      titulo: 'Remover meta?',
      mensagem: `A meta "${metaAtual.nome}" será removida.`,
      textoBotao: 'Remover',
      destrutiva: true,
    });
    if (!confirmado) {
      return;
    }
    this.metasService.remover().subscribe({
      next: () => {
        this.meta.set(null);
        this.ultimaMetaAtingida = false;
        this.notificacao.sucesso(MENSAGENS.sucesso.removerMeta);
      },
    });
  }

  protected tentarNovamenteResumo(): void {
    this.carregarResumo(this.mesSelecionado(), this.anoSelecionado());
  }

  protected tentarNovamenteLista(): void {
    this.carregarLista(this.mesSelecionado(), this.anoSelecionado(), this.tipoVisivel(), 1, false);
  }

  protected formatarData(data: string): string {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  protected tentarNovamenteMeta(): void {
    this.carregarMeta();
  }

  private carregar(mes: number, ano: number, tipo: TipoLancamento): void {
    this.carregarResumo(mes, ano);
    this.carregarMeta();
    this.carregarLista(mes, ano, tipo, 1, false);
  }

  private carregarResumo(mes: number, ano: number): void {
    this.estadoResumo.set('carregando');
    this.resumosService.mensal(mes, ano).subscribe({
      next: (resumo) => {
        this.resumo.set(resumo);
        this.estadoResumo.set('pronto');
      },
      error: () => this.estadoResumo.set('erro'),
    });
  }

  private carregarMeta(): void {
    this.estadoMeta.set('carregando');
    this.metasService.obterAtual().subscribe({
      next: (meta) => this.aplicarMetaRecarregada(meta),
      error: () => this.estadoMeta.set('erro'),
    });
  }

  private aplicarMetaRecarregada(meta: Meta | null): void {
    this.meta.set(meta);
    if (!meta) {
      this.estadoMeta.set('vazio');
      this.ultimaMetaAtingida = false;
      return;
    }
    this.estadoMeta.set('pronto');
    if (houveMetaAtingidaAgora(this.ultimaMetaAtingida, meta)) {
      this.notificacao.sucesso(formatarMensagem(MENSAGENS.sucesso.metaAtingida, { nome: meta.nome }));
      this.animarMetaAtingida();
    }
    this.ultimaMetaAtingida = meta.atingida;
  }

  private carregarLista(mes: number, ano: number, tipo: TipoLancamento, pagina: number, acumular: boolean): void {
    if (acumular) {
      this.carregandoMais.set(true);
    } else {
      this.estadoLista.set('carregando');
    }
    this.lancamentosService.listar({ tipo, mes, ano, pagina }).subscribe({
      next: (resposta) => {
        if (acumular) {
          const paginaAnterior = this.pagina();
          let itensAnteriores: Lancamento[] = [];
          if (paginaAnterior) {
            itensAnteriores = paginaAnterior.itens;
          }
          this.pagina.set({ ...resposta, itens: [...itensAnteriores, ...resposta.itens] });
          this.carregandoMais.set(false);
        } else {
          this.pagina.set(resposta);
          if (resposta.itens.length === 0) {
            this.estadoLista.set('vazio');
          } else {
            this.estadoLista.set('pronto');
          }
        }
      },
      error: () => {
        if (acumular) {
          this.carregandoMais.set(false);
        } else {
          this.estadoLista.set('erro');
        }
      },
    });
  }

  // Entrada dos cartões com stagger, respeitando o movimento reduzido.
  private animarEntradaCartoes(alvo: HTMLElement): void {
    this.contextoAnimacao?.revert();
    this.contextoAnimacao = gsap.context(() => {
      const midia = gsap.matchMedia();
      midia.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(alvo.querySelectorAll('.cartao'), { y: 16, opacity: 0, stagger: 0.06, ease: 'power2.out' });
      });
    }, alvo);
  }

  private animarMetaAtingida(): void {
    const alvo = this.elementoAnelMeta()?.nativeElement;
    if (!alvo) {
      return;
    }
    gsap.fromTo(alvo, { scale: 1 }, { scale: 1.06, duration: 0.25, yoyo: true, repeat: 1, ease: 'power1.inOut' });
  }

  ngOnDestroy(): void {
    this.contextoAnimacao?.revert();
  }
}
