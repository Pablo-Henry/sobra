import { Prisma } from '../../generated/prisma/client';

// Transação serializable pode ser abortada pelo Postgres só por conflito de concorrência
// (erro 40001/P2034), sem relação com a regra de negócio. Tenta de novo até 3 vezes.
export async function comRetentativa<T>(funcao: () => Promise<T>, tentativas = 3): Promise<T> {
  for (let tentativa = 1; tentativa <= tentativas; tentativa++) {
    try {
      return await funcao();
    } catch (erro) {
      const ehConflito = erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === 'P2034';
      if (!ehConflito || tentativa === tentativas) {
        throw erro;
      }
    }
  }
  throw new Error('inalcançável');
}
