import { Categoria, Lancamento } from '../generated/prisma/client';
import { mapearCategoria } from '../categorias/categoria.mapeador';
import { paraDataIso } from '../comum/utilitarios/datas';

export function mapearLancamento(lancamento: Lancamento & { categoria: Categoria }) {
  return {
    id: lancamento.id,
    tipo: lancamento.tipo,
    descricao: lancamento.descricao,
    valorEmCentavos: lancamento.valorEmCentavos,
    data: paraDataIso(lancamento.data),
    categoria: mapearCategoria(lancamento.categoria),
    criadoEm: lancamento.criadoEm.toISOString(),
    atualizadoEm: lancamento.atualizadoEm.toISOString(),
  };
}
