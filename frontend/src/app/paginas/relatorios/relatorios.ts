import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ChartColumn, ChevronLeft, ChevronRight, CircleAlert, LucideAngularModule } from 'lucide-angular';
import { ResumosService } from '../../nucleo/servicos/resumos.service';
import { UsuariosService } from '../../nucleo/servicos/usuarios.service';
import { ResumoAnual, TotalAno, TotalCategoria } from '../../nucleo/modelos';
import {
  NOMES_MESES_ABREVIADOS,
  descreverCategorias,
  descreverComparativoAnos,
  descreverEntradasSaidasMes,
  descreverSaidasAnoAtualAnterior,
  indiceMesDestaque,
  montarLinhasFechamentoAnual,
  montarSerieCategorias,
  montarSeriesComparativoAnos,
  montarSeriesEntradasSaidasMes,
  montarSeriesSaidasAnoAtualAnterior,
} from '../../compartilhado/utilitarios/dados-relatorios';
import { calcularValorSugerido, definirSituacaoSobra } from '../../compartilhado/utilitarios/situacao-sobra';
import { rotuloSituacao } from '../../compartilhado/utilitarios/rotulo-situacao';
import { MoedaBrlPipe } from '../../compartilhado/pipes/moeda-brl.pipe';
import { GraficoBarras } from '../../compartilhado/componentes/grafico-barras/grafico-barras';
import { ToggleSegmentado } from '../../compartilhado/componentes/toggle-segmentado/toggle-segmentado';
import { EstadoVazio } from '../../compartilhado/componentes/estado-vazio/estado-vazio';

const NOMES_MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

type Periodo = 'MENSAL' | 'ANUAL';
type EstadoBloco = 'carregando' | 'pronto' | 'vazio' | 'erro';

// RN06/9.2 do back-end: o ano aceito pelas rotas /resumos/* vai de 2000 até o ano atual + 1.
const ANO_MINIMO = 2000;

// Relatórios: visão mensal (entradas x saídas do ano + saídas por categoria do mês) e
// visão anual (fechamento de 12 meses, comparativo entre anos e saídas ano x ano anterior).
@Component({
  selector: 'app-relatorios',
  imports: [LucideAngularModule, MoedaBrlPipe, GraficoBarras, ToggleSegmentado, EstadoVazio],
  templateUrl: './relatorios.html',
  styleUrl: './relatorios.css',
})
export class Relatorios implements OnInit {
  private readonly resumosService = inject(ResumosService);
  private readonly usuariosService = inject(UsuariosService);

  protected readonly iconeAnterior = ChevronLeft;
  protected readonly iconeProximo = ChevronRight;
  protected readonly iconeVazio = ChartColumn;
  protected readonly iconeErro = CircleAlert;

  protected readonly opcoesPeriodo = [
    { valor: 'MENSAL', rotulo: 'Mensal' },
    { valor: 'ANUAL', rotulo: 'Anual' },
  ];

  protected readonly nomesMesesAbreviados = NOMES_MESES_ABREVIADOS;
  protected readonly nomesMeses = NOMES_MESES;

  private readonly anoMaximo = new Date().getFullYear() + 1;

  protected readonly anoSelecionado = signal(new Date().getFullYear());
  protected readonly periodo = signal<Periodo>('MENSAL');
  protected readonly mesCategorias = signal(new Date().getMonth() + 1);

  protected readonly podeIrParaAnoAnterior = computed(() => this.anoSelecionado() > ANO_MINIMO);
  protected readonly podeIrParaProximoAno = computed(() => this.anoSelecionado() < this.anoMaximo);

  private readonly valorSugerido = signal(0);

  // Resumo anual do ano escolhido: alimenta o gráfico mensal de entradas x saídas e a
  // tabela de fechamento anual (os dois usam o mesmo /resumos/anual?ano=).
  protected readonly resumoAno = signal<ResumoAnual | null>(null);
  protected readonly estadoResumoAno = signal<EstadoBloco>('carregando');

  protected readonly resumoAnoAnterior = signal<ResumoAnual | null>(null);
  protected readonly estadoResumoAnoAnterior = signal<EstadoBloco>('carregando');

  protected readonly totaisCategoria = signal<TotalCategoria[]>([]);
  protected readonly estadoCategorias = signal<EstadoBloco>('carregando');

  protected readonly comparativoAnos = signal<TotalAno[]>([]);
  protected readonly estadoComparativoAnos = signal<EstadoBloco>('carregando');

  protected readonly rotuloMesCategorias = computed(() => this.nomesMeses[this.mesCategorias() - 1]);

  protected readonly indiceDestaqueMes = computed(() => indiceMesDestaque(this.anoSelecionado()));

  protected readonly seriesEntradasSaidasMes = computed(() => {
    const resumo = this.resumoAno();
    if (!resumo) {
      return [];
    }
    return montarSeriesEntradasSaidasMes(resumo);
  });

  protected readonly descricaoEntradasSaidasMes = computed(() => {
    const resumo = this.resumoAno();
    if (!resumo) {
      return '';
    }
    return descreverEntradasSaidasMes(this.anoSelecionado(), resumo);
  });

  protected readonly dadosCategorias = computed(() => montarSerieCategorias(this.totaisCategoria()));

  protected readonly descricaoCategorias = computed(() =>
    descreverCategorias(this.rotuloMesCategorias(), this.anoSelecionado(), this.totaisCategoria()),
  );

  protected readonly linhasFechamentoAnual = computed(() => {
    const resumo = this.resumoAno();
    if (!resumo) {
      return [];
    }
    return montarLinhasFechamentoAnual(resumo.meses, this.valorSugerido());
  });

  protected readonly situacaoTotalAno = computed(() => {
    const resumo = this.resumoAno();
    if (!resumo) {
      return null;
    }
    return definirSituacaoSobra(resumo.total.valorGuardadoEmCentavos, this.valorSugerido() * 12);
  });

  protected readonly dadosComparativoAnos = computed(() => montarSeriesComparativoAnos(this.comparativoAnos()));

  protected readonly descricaoComparativoAnos = computed(() => descreverComparativoAnos(this.comparativoAnos()));

  protected readonly seriesSaidasAnoAtualAnterior = computed(() => {
    const atual = this.resumoAno();
    const anterior = this.resumoAnoAnterior();
    if (!atual || !anterior) {
      return [];
    }
    return montarSeriesSaidasAnoAtualAnterior(this.anoSelecionado(), atual, anterior);
  });

  protected readonly descricaoSaidasAnoAtualAnterior = computed(() => {
    const atual = this.resumoAno();
    const anterior = this.resumoAnoAnterior();
    if (!atual || !anterior) {
      return '';
    }
    return descreverSaidasAnoAtualAnterior(this.anoSelecionado(), atual, anterior);
  });

  protected readonly estadoSaidasAnoAtualAnterior = computed(() => {
    if (this.estadoResumoAno() === 'carregando' || this.estadoResumoAnoAnterior() === 'carregando') {
      return 'carregando';
    }
    if (this.estadoResumoAno() === 'erro' || this.estadoResumoAnoAnterior() === 'erro') {
      return 'erro';
    }
    const atual = this.resumoAno();
    const anterior = this.resumoAnoAnterior();
    if (atual && anterior && atual.total.saidas === 0 && anterior.total.saidas === 0) {
      return 'vazio';
    }
    return 'pronto';
  });

  constructor(titulo: Title) {
    titulo.setTitle('Sobra · Relatórios');
  }

  ngOnInit(): void {
    this.usuariosService.obterPerfil().subscribe({
      next: (usuario) => this.valorSugerido.set(calcularValorSugerido(usuario.salarioEmCentavos)),
    });
    this.carregarComparativoAnos();
    this.carregarResumoAno(this.anoSelecionado());
    this.carregarCategorias(this.mesCategorias(), this.anoSelecionado());
  }

  protected rotuloSituacao(situacao: ReturnType<typeof definirSituacaoSobra> | null): string {
    if (!situacao) {
      return '';
    }
    return rotuloSituacao(situacao);
  }

  protected classeBadgeSituacao(situacao: string): string {
    return `badge-sobra-${situacao}`;
  }

  protected aoMudarPeriodo(valor: string): void {
    this.periodo.set(valor as Periodo);
  }

  protected irParaAnoAnterior(): void {
    if (!this.podeIrParaAnoAnterior()) {
      return;
    }
    this.mudarAno(this.anoSelecionado() - 1);
  }

  protected irParaProximoAno(): void {
    if (!this.podeIrParaProximoAno()) {
      return;
    }
    this.mudarAno(this.anoSelecionado() + 1);
  }

  protected aoMudarMesCategorias(mes: string): void {
    const novoMes = Number(mes);
    this.mesCategorias.set(novoMes);
    this.carregarCategorias(novoMes, this.anoSelecionado());
  }

  protected tentarNovamenteResumoAno(): void {
    this.carregarResumoAno(this.anoSelecionado());
  }

  protected tentarNovamenteCategorias(): void {
    this.carregarCategorias(this.mesCategorias(), this.anoSelecionado());
  }

  protected tentarNovamenteComparativoAnos(): void {
    this.carregarComparativoAnos();
  }

  private mudarAno(novoAno: number): void {
    this.anoSelecionado.set(novoAno);
    this.carregarResumoAno(novoAno);
    this.carregarCategorias(this.mesCategorias(), novoAno);
  }

  private carregarResumoAno(ano: number): void {
    this.estadoResumoAno.set('carregando');
    this.resumosService.anual(ano).subscribe({
      next: (resumo) => {
        this.resumoAno.set(resumo);
        if (resumo.total.entradas === 0 && resumo.total.saidas === 0) {
          this.estadoResumoAno.set('vazio');
        } else {
          this.estadoResumoAno.set('pronto');
        }
      },
      error: () => this.estadoResumoAno.set('erro'),
    });

    this.estadoResumoAnoAnterior.set('carregando');
    this.resumosService.anual(ano - 1).subscribe({
      next: (resumo) => {
        this.resumoAnoAnterior.set(resumo);
        this.estadoResumoAnoAnterior.set('pronto');
      },
      error: () => this.estadoResumoAnoAnterior.set('erro'),
    });
  }

  private carregarCategorias(mes: number, ano: number): void {
    this.estadoCategorias.set('carregando');
    this.resumosService.mensalPorCategoria(mes, ano, 'SAIDA').subscribe({
      next: (totais) => {
        this.totaisCategoria.set(totais);
        if (totais.length === 0) {
          this.estadoCategorias.set('vazio');
        } else {
          this.estadoCategorias.set('pronto');
        }
      },
      error: () => this.estadoCategorias.set('erro'),
    });
  }

  private carregarComparativoAnos(): void {
    this.estadoComparativoAnos.set('carregando');
    this.resumosService.comparativoAnos(3).subscribe({
      next: (totais) => {
        this.comparativoAnos.set(totais);
        const semMovimento = totais.every((total) => total.entradas === 0 && total.saidas === 0);
        if (semMovimento) {
          this.estadoComparativoAnos.set('vazio');
        } else {
          this.estadoComparativoAnos.set('pronto');
        }
      },
      error: () => this.estadoComparativoAnos.set('erro'),
    });
  }
}
