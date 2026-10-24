import { ResumoAnual, TotalAno, TotalCategoria, TotalMes } from '../../nucleo/modelos';
import {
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
} from './dados-relatorios';

function totalMes(mes: number, entradas: number, saidas: number): TotalMes {
  return { mes, entradas, saidas, sobra: entradas - saidas };
}

function resumoAnual(ano: number, meses: TotalMes[]): ResumoAnual {
  const entradas = meses.reduce((soma, m) => soma + m.entradas, 0);
  const saidas = meses.reduce((soma, m) => soma + m.saidas, 0);
  return { ano, meses, total: { entradas, saidas, sobra: entradas - saidas, valorGuardadoEmCentavos: 0 } };
}

describe('dados-relatorios', () => {
  describe('montarLinhasFechamentoAnual', () => {
    it('calcula a situação de cada mês a partir da sobra e do valor sugerido', () => {
      const meses = [totalMes(1, 500000, 600000), totalMes(2, 500000, 400000), totalMes(3, 500000, 350000)];
      const linhas = montarLinhasFechamentoAnual(meses, 150000);

      expect(linhas[0].situacao).toBe('NEGATIVA');
      expect(linhas[1].situacao).toBe('ABAIXO_DA_META');
      expect(linhas[2].situacao).toBe('META_ATINGIDA');
      expect(linhas[0].mes).toBe(1);
    });
  });

  describe('indiceMesDestaque', () => {
    it('retorna o mês atual (0-based) quando o ano é o ano corrente', () => {
      const anoAtual = new Date().getFullYear();
      expect(indiceMesDestaque(anoAtual)).toBe(new Date().getMonth());
    });

    it('retorna null para qualquer outro ano', () => {
      const anoPassado = new Date().getFullYear() - 1;
      expect(indiceMesDestaque(anoPassado)).toBeNull();
    });
  });

  describe('montarSeriesEntradasSaidasMes', () => {
    it('monta uma série de entradas e uma de saídas, na ordem dos 12 meses', () => {
      const meses = Array.from({ length: 12 }, (_valor, indice) => totalMes(indice + 1, 1000 * (indice + 1), 500));
      const resumo = resumoAnual(2026, meses);

      const series = montarSeriesEntradasSaidasMes(resumo);

      expect(series).toHaveLength(2);
      expect(series[0]).toEqual({ nome: 'Entradas', valores: meses.map((m) => m.entradas), cor: 'primaria' });
      expect(series[1]).toEqual({ nome: 'Saídas', valores: meses.map((m) => m.saidas), cor: 'marinho' });
    });
  });

  describe('descreverEntradasSaidasMes', () => {
    it('resume o ano e os totais em reais', () => {
      const resumo = resumoAnual(2026, [totalMes(1, 500000, 400000)]);
      const texto = descreverEntradasSaidasMes(2026, resumo);
      expect(texto).toContain('2026');
      expect(texto).toContain('5.000,00');
      expect(texto).toContain('4.000,00');
    });
  });

  describe('montarSerieCategorias', () => {
    it('converte os totais por categoria em rótulos e uma série única', () => {
      const totais: TotalCategoria[] = [
        { categoria: { id: '1', nome: 'Mercado', tipo: 'SAIDA', icone: 'shopping-cart', padrao: true }, totalEmCentavos: 30000 },
        { categoria: { id: '2', nome: 'Transporte', tipo: 'SAIDA', icone: 'car', padrao: true }, totalEmCentavos: 12000 },
      ];

      const dados = montarSerieCategorias(totais);

      expect(dados.rotulos).toEqual(['Mercado', 'Transporte']);
      expect(dados.series).toEqual([{ nome: 'Saídas', valores: [30000, 12000], cor: 'marinho' }]);
    });
  });

  describe('descreverCategorias', () => {
    it('avisa quando não há saídas no mês', () => {
      const texto = descreverCategorias('outubro', 2026, []);
      expect(texto).toContain('Nenhuma saída');
      expect(texto).toContain('outubro de 2026');
    });

    it('aponta a maior categoria quando há dados', () => {
      const totais: TotalCategoria[] = [
        { categoria: { id: '1', nome: 'Mercado', tipo: 'SAIDA', icone: 'shopping-cart', padrao: true }, totalEmCentavos: 30000 },
      ];
      const texto = descreverCategorias('outubro', 2026, totais);
      expect(texto).toContain('Mercado');
      expect(texto).toContain('300,00');
    });
  });

  describe('montarSeriesComparativoAnos', () => {
    it('converte os totais por ano em rótulos e duas séries', () => {
      const totais: TotalAno[] = [
        { ano: 2024, entradas: 100, saidas: 80, sobra: 20 },
        { ano: 2025, entradas: 200, saidas: 150, sobra: 50 },
      ];

      const dados = montarSeriesComparativoAnos(totais);

      expect(dados.rotulos).toEqual(['2024', '2025']);
      expect(dados.series[0]).toEqual({ nome: 'Entradas', valores: [100, 200], cor: 'primaria' });
      expect(dados.series[1]).toEqual({ nome: 'Saídas', valores: [80, 150], cor: 'marinho' });
    });
  });

  describe('descreverComparativoAnos', () => {
    it('lista os anos comparados', () => {
      const totais: TotalAno[] = [
        { ano: 2024, entradas: 0, saidas: 0, sobra: 0 },
        { ano: 2025, entradas: 0, saidas: 0, sobra: 0 },
      ];
      expect(descreverComparativoAnos(totais)).toContain('2024, 2025');
    });
  });

  describe('montarSeriesSaidasAnoAtualAnterior', () => {
    it('monta as duas séries de saídas, com o ano atual em marinho e o anterior em primária', () => {
      const atual = resumoAnual(2026, [totalMes(1, 0, 100)]);
      const anterior = resumoAnual(2025, [totalMes(1, 0, 80)]);

      const series = montarSeriesSaidasAnoAtualAnterior(2026, atual, anterior);

      expect(series[0]).toEqual({ nome: 'Saídas 2026', valores: [100], cor: 'marinho' });
      expect(series[1]).toEqual({ nome: 'Saídas 2025', valores: [80], cor: 'primaria' });
    });
  });

  describe('descreverSaidasAnoAtualAnterior', () => {
    it('resume os totais de saídas dos dois anos', () => {
      const atual = resumoAnual(2026, [totalMes(1, 0, 100000)]);
      const anterior = resumoAnual(2025, [totalMes(1, 0, 80000)]);
      const texto = descreverSaidasAnoAtualAnterior(2026, atual, anterior);
      expect(texto).toContain('2026');
      expect(texto).toContain('2025');
      expect(texto).toContain('1.000,00');
      expect(texto).toContain('800,00');
    });
  });
});
