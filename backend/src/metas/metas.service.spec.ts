import { ExcecaoApi } from '../comum/excecao-api';
import { PrismaService } from '../prisma/prisma.service';
import { ResumosService } from '../resumos/resumos.service';
import { MetasService } from './metas.service';

describe('MetasService', () => {
  let service: MetasService;
  let tx: {
    meta: { findUnique: jest.Mock; update: jest.Mock };
    aporteMeta: { create: jest.Mock };
  };
  let prisma: {
    meta: { updateMany: jest.Mock; findUnique: jest.Mock; findUniqueOrThrow: jest.Mock };
    aporteMeta: { create: jest.Mock };
    $transaction: jest.Mock;
  };
  let resumosService: { sobraEValorGuardadoDoMes: jest.Mock; somaAportesMetaDoMes: jest.Mock };

  const metaBase = {
    id: 'meta-1',
    usuarioId: 'usuario-1',
    nome: 'Viagem',
    valorAlvoEmCentavos: 500000,
    prazo: null,
    valorAcumuladoEmCentavos: 100000,
    criadoEm: new Date('2026-01-01'),
  };

  beforeEach(() => {
    tx = {
      meta: { findUnique: jest.fn(), update: jest.fn() },
      aporteMeta: { create: jest.fn() },
    };
    prisma = {
      meta: { updateMany: jest.fn(), findUnique: jest.fn(), findUniqueOrThrow: jest.fn() },
      aporteMeta: { create: jest.fn() },
      // Simula o $transaction do Prisma chamando a função recebida já com o `tx` de mentira
      $transaction: jest.fn((funcao: (tx: unknown) => unknown) => funcao(tx)),
    };
    resumosService = { sobraEValorGuardadoDoMes: jest.fn(), somaAportesMetaDoMes: jest.fn() };
    service = new MetasService(prisma as unknown as PrismaService, resumosService as unknown as ResumosService);
  });

  describe('aportar', () => {
    it('aporta dentro do limite disponível (sobra - guardado manual - outros aportes)', async () => {
      tx.meta.findUnique.mockResolvedValue(metaBase);
      resumosService.sobraEValorGuardadoDoMes.mockResolvedValue({ sobra: 300000, valorGuardadoEmCentavos: 50000 });
      resumosService.somaAportesMetaDoMes.mockResolvedValue(0);
      tx.meta.update.mockResolvedValue({ ...metaBase, valorAcumuladoEmCentavos: 200000 });

      const resultado = await service.aportar('usuario-1', { valorEmCentavos: 100000 });

      // disponivel = 300000 - 50000 - 0 = 250000, 100000 está dentro
      expect(tx.meta.update).toHaveBeenCalledWith({
        where: { usuarioId: 'usuario-1' },
        data: { valorAcumuladoEmCentavos: { increment: 100000 } },
      });
      expect(tx.aporteMeta.create).toHaveBeenCalledWith({
        data: { usuarioId: 'usuario-1', valorEmCentavos: 100000 },
      });
      expect(resultado.valorAcumuladoEmCentavos).toBe(200000);
      expect(prisma.$transaction).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ isolationLevel: expect.anything() }),
      );
    });

    it('recusa aporte acima do limite disponível com 400 e não grava nada', async () => {
      tx.meta.findUnique.mockResolvedValue(metaBase);
      resumosService.sobraEValorGuardadoDoMes.mockResolvedValue({ sobra: 100000, valorGuardadoEmCentavos: 50000 });
      resumosService.somaAportesMetaDoMes.mockResolvedValue(0);

      // disponivel = 100000 - 50000 - 0 = 50000, pedir 60000 deve falhar
      await expect(service.aportar('usuario-1', { valorEmCentavos: 60000 })).rejects.toThrow(ExcecaoApi);
      expect(tx.meta.update).not.toHaveBeenCalled();
      expect(tx.aporteMeta.create).not.toHaveBeenCalled();
    });

    it('trata sobra negativa como limite zero (qualquer aporte falha)', async () => {
      tx.meta.findUnique.mockResolvedValue(metaBase);
      resumosService.sobraEValorGuardadoDoMes.mockResolvedValue({ sobra: -50000, valorGuardadoEmCentavos: 0 });
      resumosService.somaAportesMetaDoMes.mockResolvedValue(0);

      await expect(service.aportar('usuario-1', { valorEmCentavos: 1 })).rejects.toThrow(ExcecaoApi);
      expect(tx.meta.update).not.toHaveBeenCalled();
    });

    it('lança NAO_ENCONTRADO quando o usuário não tem meta', async () => {
      tx.meta.findUnique.mockResolvedValue(null);

      await expect(service.aportar('usuario-1', { valorEmCentavos: 1000 })).rejects.toThrow(ExcecaoApi);
      expect(resumosService.sobraEValorGuardadoDoMes).not.toHaveBeenCalled();
    });
  });

  describe('retirar', () => {
    it('retira dentro do valor acumulado sem verificar a sobra do mês', async () => {
      prisma.meta.updateMany.mockResolvedValue({ count: 1 });
      prisma.meta.findUniqueOrThrow.mockResolvedValue({ ...metaBase, valorAcumuladoEmCentavos: 40000 });

      const resultado = await service.retirar('usuario-1', { valorEmCentavos: 60000 });

      expect(resumosService.sobraEValorGuardadoDoMes).not.toHaveBeenCalled();
      expect(prisma.meta.updateMany).toHaveBeenCalledWith({
        where: { usuarioId: 'usuario-1', valorAcumuladoEmCentavos: { gte: 60000 } },
        data: { valorAcumuladoEmCentavos: { decrement: 60000 } },
      });
      expect(prisma.aporteMeta.create).toHaveBeenCalledWith({
        data: { usuarioId: 'usuario-1', valorEmCentavos: -60000 },
      });
      expect(resultado.valorAcumuladoEmCentavos).toBe(40000);
      expect(resultado.atingidaAgora).toBe(false);
    });

    it('recusa retirada acima do valor acumulado com 400 e não altera nada', async () => {
      prisma.meta.updateMany.mockResolvedValue({ count: 0 });
      prisma.meta.findUnique.mockResolvedValue(metaBase);

      await expect(service.retirar('usuario-1', { valorEmCentavos: 200000 })).rejects.toThrow(ExcecaoApi);
      expect(prisma.aporteMeta.create).not.toHaveBeenCalled();
    });

    it('lança NAO_ENCONTRADO quando o usuário não tem meta', async () => {
      prisma.meta.updateMany.mockResolvedValue({ count: 0 });
      prisma.meta.findUnique.mockResolvedValue(null);

      await expect(service.retirar('usuario-1', { valorEmCentavos: 1000 })).rejects.toThrow(ExcecaoApi);
      expect(prisma.aporteMeta.create).not.toHaveBeenCalled();
    });
  });
});
