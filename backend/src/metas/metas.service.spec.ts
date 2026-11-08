import { ExcecaoApi } from '../comum/excecao-api';
import { PrismaService } from '../prisma/prisma.service';
import { ResumosService } from '../resumos/resumos.service';
import { MetasService } from './metas.service';

describe('MetasService', () => {
  let service: MetasService;
  let prisma: {
    meta: { findUnique: jest.Mock; update: jest.Mock };
    aporteMeta: { create: jest.Mock };
  };
  let resumosService: { mensal: jest.Mock; somaAportesMetaDoMes: jest.Mock };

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
    prisma = {
      meta: { findUnique: jest.fn(), update: jest.fn() },
      aporteMeta: { create: jest.fn() },
    };
    resumosService = { mensal: jest.fn(), somaAportesMetaDoMes: jest.fn() };
    service = new MetasService(prisma as unknown as PrismaService, resumosService as unknown as ResumosService);
  });

  describe('aportar', () => {
    it('aporta dentro do limite disponível (sobra - guardado manual - outros aportes)', async () => {
      prisma.meta.findUnique.mockResolvedValue(metaBase);
      resumosService.mensal.mockResolvedValue({ sobra: 300000, valorGuardadoEmCentavos: 50000 });
      resumosService.somaAportesMetaDoMes.mockResolvedValue(0);
      prisma.meta.update.mockResolvedValue({ ...metaBase, valorAcumuladoEmCentavos: 200000 });

      const resultado = await service.aportar('usuario-1', { valorEmCentavos: 100000 });

      // disponivel = 300000 - 50000 - 0 = 250000, 100000 está dentro
      expect(prisma.meta.update).toHaveBeenCalledWith({
        where: { usuarioId: 'usuario-1' },
        data: { valorAcumuladoEmCentavos: { increment: 100000 } },
      });
      expect(prisma.aporteMeta.create).toHaveBeenCalledWith({
        data: { usuarioId: 'usuario-1', valorEmCentavos: 100000 },
      });
      expect(resultado.valorAcumuladoEmCentavos).toBe(200000);
    });

    it('recusa aporte acima do limite disponível com 400 e não grava nada', async () => {
      prisma.meta.findUnique.mockResolvedValue(metaBase);
      resumosService.mensal.mockResolvedValue({ sobra: 100000, valorGuardadoEmCentavos: 50000 });
      resumosService.somaAportesMetaDoMes.mockResolvedValue(0);

      // disponivel = 100000 - 50000 - 0 = 50000, pedir 60000 deve falhar
      await expect(service.aportar('usuario-1', { valorEmCentavos: 60000 })).rejects.toThrow(ExcecaoApi);
      expect(prisma.meta.update).not.toHaveBeenCalled();
      expect(prisma.aporteMeta.create).not.toHaveBeenCalled();
    });

    it('trata sobra negativa como limite zero (qualquer aporte falha)', async () => {
      prisma.meta.findUnique.mockResolvedValue(metaBase);
      resumosService.mensal.mockResolvedValue({ sobra: -50000, valorGuardadoEmCentavos: 0 });
      resumosService.somaAportesMetaDoMes.mockResolvedValue(0);

      await expect(service.aportar('usuario-1', { valorEmCentavos: 1 })).rejects.toThrow(ExcecaoApi);
      expect(prisma.meta.update).not.toHaveBeenCalled();
    });

    it('lança NAO_ENCONTRADO quando o usuário não tem meta', async () => {
      prisma.meta.findUnique.mockResolvedValue(null);

      await expect(service.aportar('usuario-1', { valorEmCentavos: 1000 })).rejects.toThrow(ExcecaoApi);
      expect(resumosService.mensal).not.toHaveBeenCalled();
    });
  });

  describe('retirar', () => {
    it('retira dentro do valor acumulado sem verificar a sobra do mês', async () => {
      prisma.meta.findUnique.mockResolvedValue(metaBase);
      prisma.meta.update.mockResolvedValue({ ...metaBase, valorAcumuladoEmCentavos: 40000 });

      const resultado = await service.retirar('usuario-1', { valorEmCentavos: 60000 });

      expect(resumosService.mensal).not.toHaveBeenCalled();
      expect(prisma.meta.update).toHaveBeenCalledWith({
        where: { usuarioId: 'usuario-1' },
        data: { valorAcumuladoEmCentavos: { decrement: 60000 } },
      });
      expect(prisma.aporteMeta.create).toHaveBeenCalledWith({
        data: { usuarioId: 'usuario-1', valorEmCentavos: -60000 },
      });
      expect(resultado.valorAcumuladoEmCentavos).toBe(40000);
      expect(resultado.atingidaAgora).toBe(false);
    });

    it('recusa retirada acima do valor acumulado com 400 e não altera nada', async () => {
      prisma.meta.findUnique.mockResolvedValue(metaBase);

      await expect(service.retirar('usuario-1', { valorEmCentavos: 200000 })).rejects.toThrow(ExcecaoApi);
      expect(prisma.meta.update).not.toHaveBeenCalled();
      expect(prisma.aporteMeta.create).not.toHaveBeenCalled();
    });

    it('lança NAO_ENCONTRADO quando o usuário não tem meta', async () => {
      prisma.meta.findUnique.mockResolvedValue(null);

      await expect(service.retirar('usuario-1', { valorEmCentavos: 1000 })).rejects.toThrow(ExcecaoApi);
      expect(prisma.meta.update).not.toHaveBeenCalled();
    });
  });
});
