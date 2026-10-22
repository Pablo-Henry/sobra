import { ResumoAnual, SituacaoSobra, TotalAno, TotalCategoria, TotalMes } from '../../nucleo/modelos';
import { SerieGrafico } from '../componentes/grafico-barras/grafico-barras';
import { formatarBrl } from './dinheiro';
import { definirSituacaoSobra } from './situacao-sobra';

export const NOMES_MESES_ABREVIADOS = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

// Linha da tabela de fechamento anual, com a situação da sobra já calculada (RN04).
export interface LinhaFechamentoAnual extends TotalMes {
  situacao: SituacaoSobra;
}

export function montarLinhasFechamentoAnual(meses: TotalMes[], valorSugerido: number): LinhaFechamentoAnual[] {
  return meses.map((mes) => ({ ...mes, situacao: definirSituacaoSobra(mes.sobra, valorSugerido) }));
}

// Índice (0-based) do mês atual, só quando o ano escolhido é o ano corrente. Usado para
// destacar a barra do mês atual no gráfico de entradas x saídas (§12.3).
export function indiceMesDestaque(ano: number): number | null {
  const hoje = new Date();
  if (ano !== hoje.getFullYear()) {
    return null;
  }
  return hoje.getMonth();
}

export function montarSeriesEntradasSaidasMes(resumo: ResumoAnual): SerieGrafico[] {
  return [
    { nome: 'Entradas', valores: resumo.meses.map((mes) => mes.entradas), cor: 'primaria' },
    { nome: 'Saídas', valores: resumo.meses.map((mes) => mes.saidas), cor: 'marinho' },
  ];
}

export function descreverEntradasSaidasMes(ano: number, resumo: ResumoAnual): string {
  return (
    `Entradas e saídas de cada mês de ${ano}. ` +
    `Total de entradas: ${formatarBrl(resumo.total.entradas)}. ` +
    `Total de saídas: ${formatarBrl(resumo.total.saidas)}.`
  );
}

export interface DadosGraficoCategorias {
  rotulos: string[];
  series: SerieGrafico[];
}

export function montarSerieCategorias(totais: TotalCategoria[]): DadosGraficoCategorias {
  return {
    rotulos: totais.map((total) => total.categoria.nome),
    series: [{ nome: 'Saídas', valores: totais.map((total) => total.totalEmCentavos), cor: 'marinho' }],
  };
}

export function descreverCategorias(rotuloMes: string, ano: number, totais: TotalCategoria[]): string {
  if (totais.length === 0) {
    return `Nenhuma saída registrada em ${rotuloMes} de ${ano}.`;
  }
  const maiorCategoria = totais[0];
  return (
    `Saídas por categoria em ${rotuloMes} de ${ano}, da maior para a menor. ` +
    `Maior categoria: ${maiorCategoria.categoria.nome}, ${formatarBrl(maiorCategoria.totalEmCentavos)}.`
  );
}

export interface DadosGraficoComparativoAnos {
  rotulos: string[];
  series: SerieGrafico[];
}

export function montarSeriesComparativoAnos(totais: TotalAno[]): DadosGraficoComparativoAnos {
  return {
    rotulos: totais.map((total) => String(total.ano)),
    series: [
      { nome: 'Entradas', valores: totais.map((total) => total.entradas), cor: 'primaria' },
      { nome: 'Saídas', valores: totais.map((total) => total.saidas), cor: 'marinho' },
    ],
  };
}

export function descreverComparativoAnos(totais: TotalAno[]): string {
  const anos = totais.map((total) => total.ano).join(', ');
  return `Comparativo de entradas e saídas dos anos ${anos}.`;
}

export function montarSeriesSaidasAnoAtualAnterior(
  anoAtual: number,
  resumoAtual: ResumoAnual,
  resumoAnterior: ResumoAnual,
): SerieGrafico[] {
  return [
    { nome: `Saídas ${anoAtual}`, valores: resumoAtual.meses.map((mes) => mes.saidas), cor: 'marinho' },
    { nome: `Saídas ${anoAtual - 1}`, valores: resumoAnterior.meses.map((mes) => mes.saidas), cor: 'primaria' },
  ];
}

export function descreverSaidasAnoAtualAnterior(
  anoAtual: number,
  resumoAtual: ResumoAnual,
  resumoAnterior: ResumoAnual,
): string {
  return (
    `Saídas mês a mês: ${anoAtual}, total de ${formatarBrl(resumoAtual.total.saidas)}, ` +
    `comparado a ${anoAtual - 1}, total de ${formatarBrl(resumoAnterior.total.saidas)}.`
  );
}
