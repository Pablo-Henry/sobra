import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, TipoLancamento } from '../src/generated/prisma/client';

const adaptador = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: adaptador });

const categoriasPadrao = [
  { nome: 'Salário', tipo: TipoLancamento.ENTRADA, icone: 'wallet' },
  { nome: 'Freelance', tipo: TipoLancamento.ENTRADA, icone: 'briefcase' },
  { nome: 'Investimentos', tipo: TipoLancamento.ENTRADA, icone: 'trending-up' },
  { nome: 'Outros', tipo: TipoLancamento.ENTRADA, icone: 'plus-circle' },
  { nome: 'Moradia', tipo: TipoLancamento.SAIDA, icone: 'house' },
  { nome: 'Alimentação', tipo: TipoLancamento.SAIDA, icone: 'utensils' },
  { nome: 'Transporte', tipo: TipoLancamento.SAIDA, icone: 'bus' },
  { nome: 'Saúde', tipo: TipoLancamento.SAIDA, icone: 'heart-pulse' },
  { nome: 'Lazer', tipo: TipoLancamento.SAIDA, icone: 'party-popper' },
  { nome: 'Educação', tipo: TipoLancamento.SAIDA, icone: 'graduation-cap' },
  { nome: 'Contas', tipo: TipoLancamento.SAIDA, icone: 'receipt' },
  { nome: 'Outros', tipo: TipoLancamento.SAIDA, icone: 'circle-ellipsis' },
];

async function semear() {
  for (const categoria of categoriasPadrao) {
    // Só cria se ainda não existir (rodar o seed duas vezes não duplica)
    const existente = await prisma.categoria.findFirst({
      where: { nome: categoria.nome, tipo: categoria.tipo, usuarioId: null },
    });
    if (!existente) {
      await prisma.categoria.create({ data: categoria });
    }
  }
}

semear()
  .then(() => prisma.$disconnect())
  .catch(async (erro) => {
    console.error(erro);
    await prisma.$disconnect();
    process.exit(1);
  });
