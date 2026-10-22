import { AfterViewInit, Component, ElementRef, OnDestroy, effect, inject, input, viewChild } from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  ChartDataset,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { TemaService } from '../../../nucleo/servicos/tema.service';
import { MoedaBrlPipe } from '../../pipes/moeda-brl.pipe';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export type CorSerie = 'primaria' | 'marinho' | 'perigo';

export interface SerieGrafico {
  nome: string;
  valores: number[];
  cor: CorSerie;
}

const NOME_TRILHO = 'trilho';

// Lê uma cor direto dos tokens do tema, nunca um valor fixo no código.
function lerToken(nome: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
}

// Gráfico de barras (Chart.js) no estilo do design system: barras em pílula, trilho de
// fundo, destaque do mês atual e tooltip marinha. Usado em todos os gráficos de Relatórios.
@Component({
  selector: 'app-grafico-barras',
  imports: [MoedaBrlPipe],
  templateUrl: './grafico-barras.html',
  styleUrl: './grafico-barras.css',
})
export class GraficoBarras implements AfterViewInit, OnDestroy {
  readonly titulo = input.required<string>();
  readonly descricaoAcessivel = input.required<string>();
  readonly rotulos = input.required<string[]>();
  readonly series = input.required<SerieGrafico[]>();
  readonly indiceDestaque = input<number | null>(null);
  readonly horizontal = input(false);

  private readonly tela = viewChild.required<ElementRef<HTMLCanvasElement>>('tela');
  private readonly tema = inject(TemaService);
  private grafico?: Chart;

  constructor() {
    // Redesenha quando os dados ou o tema mudam
    effect(() => {
      this.tema.temaAtual();
      this.series();
      this.rotulos();
      this.indiceDestaque();
      this.horizontal();
      if (this.grafico) {
        this.desenhar();
      }
    });
  }

  ngAfterViewInit(): void {
    this.desenhar();
  }

  private corDaSerie(serie: SerieGrafico, indice: number): string {
    if (this.indiceDestaque() === indice && this.series().length === 1) {
      return lerToken('--cor-primaria');
    }
    if (serie.cor === 'primaria') {
      return lerToken('--cor-primaria');
    }
    if (serie.cor === 'perigo') {
      return lerToken('--cor-perigo');
    }
    // --cor-marinho não muda no tema escuro (fica quase igual ao fundo); usamos
    // --cor-texto nesse tema para manter contraste suficiente (§14).
    if (this.tema.temaAtual() === 'dark') {
      return lerToken('--cor-texto');
    }
    return lerToken('--cor-marinho');
  }

  private desenhar(): void {
    this.grafico?.destroy();
    const corTexto = lerToken('--cor-texto-suave');
    const corBorda = lerToken('--cor-borda');
    const corTrilho = lerToken('--cor-primaria-suave');
    let eixoIndice: 'x' | 'y' = 'x';
    if (this.horizontal()) {
      eixoIndice = 'y';
    }

    const datasets: ChartDataset<'bar', number[]>[] = this.series().map((serie) => ({
      label: serie.nome,
      data: serie.valores.map((valor) => valor / 100),
      backgroundColor: serie.valores.map((_valor, indice) => this.corDaSerie(serie, indice)),
      borderRadius: 999,
      borderSkipped: false,
      maxBarThickness: 28,
      order: 1,
    }));

    // O "trilho" (fundo da barra) só faz sentido com uma série só, como nas saídas por categoria.
    if (this.series().length === 1) {
      const maiorValor = Math.max(1, ...this.series()[0].valores);
      datasets.push({
        label: NOME_TRILHO,
        data: this.rotulos().map(() => maiorValor / 100),
        backgroundColor: corTrilho,
        borderRadius: 999,
        borderSkipped: false,
        maxBarThickness: 28,
        order: 2,
        grouped: false,
      });
    }

    this.grafico = new Chart(this.tela().nativeElement, {
      type: 'bar',
      data: {
        labels: this.rotulos(),
        datasets,
      },
      options: {
        indexAxis: eixoIndice,
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: corTexto,
              font: { family: 'Poppins', size: 12 },
              usePointStyle: true,
              filter: (item) => item.text !== NOME_TRILHO,
            },
          },
          tooltip: {
            backgroundColor: lerToken('--cor-marinho'),
            cornerRadius: 999,
            padding: { x: 12, y: 6 },
            filter: (contexto) => contexto.dataset.label !== NOME_TRILHO,
            callbacks: {
              label: (contexto) =>
                `${contexto.dataset.label}: ${Number(contexto.raw).toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: corTexto, font: { family: 'Poppins', size: 12 } },
            border: { display: false },
          },
          y: {
            grid: { color: corBorda },
            ticks: { color: corTexto, font: { family: 'Poppins', size: 12 } },
            border: { display: false },
          },
        },
      },
    });
  }

  ngOnDestroy(): void {
    this.grafico?.destroy();
  }
}
