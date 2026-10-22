import { INestApplication } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import request from 'supertest';
import { PrismaClient } from '../src/generated/prisma/client';
import { cadastrarUsuarioTeste, criarAppTeste, limparUsuariosTeste } from './utilitarios-e2e';

describe('Metas (e2e)', () => {
  let app: INestApplication;
  let tokenA: string;
  let tokenB: string;
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

  beforeAll(async () => {
    app = await criarAppTeste();
    tokenA = (await cadastrarUsuarioTeste(app, 'meta-a', '52998224725')).token;
    tokenB = (await cadastrarUsuarioTeste(app, 'meta-b', '11144477735')).token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await limparUsuariosTeste('teste.meta-a@exemplo.com', 'teste.meta-b@exemplo.com');
    await app.close();
  });

  it('começa sem meta', async () => {
    const resposta = await request(app.getHttpServer()).get('/api/metas').set('Authorization', `Bearer ${tokenA}`);
    expect(resposta.status).toBe(200);
    expect(resposta.body).toBeNull();
  });

  it('recusa valorAlvoEmCentavos igual a zero antes de calcular o progresso', async () => {
    const resposta = await request(app.getHttpServer())
      .put('/api/metas')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Viagem', valorAlvoEmCentavos: 0 });
    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('VALIDACAO_FALHOU');
  });

  it('recusa valorAlvoEmCentavos negativo antes de calcular o progresso', async () => {
    const resposta = await request(app.getHttpServer())
      .put('/api/metas')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Viagem', valorAlvoEmCentavos: -500000 });
    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('VALIDACAO_FALHOU');
  });

  it('recusa prazo no passado', async () => {
    const resposta = await request(app.getHttpServer())
      .put('/api/metas')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Viagem', valorAlvoEmCentavos: 500000, prazo: '2020-01-01' });
    expect(resposta.status).toBe(400);
  });

  it('salva meta com progresso zerado e não aparece para outro usuário', async () => {
    const salva = await request(app.getHttpServer())
      .put('/api/metas')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Viagem', valorAlvoEmCentavos: 500000 });
    expect(salva.status).toBe(200);
    expect(salva.body.progresso).toBe(0);
    expect(salva.body.valorAcumuladoEmCentavos).toBe(0);
    expect(salva.body.atingida).toBe(false);

    const deB = await request(app.getHttpServer()).get('/api/metas').set('Authorization', `Bearer ${tokenB}`);
    expect(deB.body).toBeNull();
  });

  it('substitui a meta existente e o progresso recomeça', async () => {
    const primeira = await request(app.getHttpServer())
      .put('/api/metas')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Viagem', valorAlvoEmCentavos: 500000 });
    const criadoEmAntigo = primeira.body.criadoEm;

    // Empurra a meta para o passado para simular progresso acumulado
    await prisma.meta.update({
      where: { id: primeira.body.id },
      data: { criadoEm: new Date('2026-08-01T00:00:00.000Z') },
    });
    const comProgresso = await request(app.getHttpServer()).get('/api/metas').set('Authorization', `Bearer ${tokenA}`);
    expect(comProgresso.body.criadoEm).not.toBe(criadoEmAntigo);

    const substituida = await request(app.getHttpServer())
      .put('/api/metas')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Carro novo', valorAlvoEmCentavos: 900000 });
    expect(substituida.status).toBe(200);
    expect(substituida.body.nome).toBe('Carro novo');
    expect(substituida.body.progresso).toBe(0);
    expect(substituida.body.valorAcumuladoEmCentavos).toBe(0);
  });

  it('remove a meta e devolve 404 se não houver', async () => {
    const primeira = await request(app.getHttpServer()).delete('/api/metas').set('Authorization', `Bearer ${tokenA}`);
    expect(primeira.status).toBe(204);
    const segunda = await request(app.getHttpServer()).delete('/api/metas').set('Authorization', `Bearer ${tokenA}`);
    expect(segunda.status).toBe(404);
  });

  it('calcula o progresso somando só as sobras positivas desde a criação, contando mês negativo como 0', async () => {
    const servidor = app.getHttpServer();
    const cabecalho = { Authorization: `Bearer ${tokenA}` };
    const entradas = await request(servidor).get('/api/categorias?tipo=ENTRADA').set(cabecalho);
    const saidas = await request(servidor).get('/api/categorias?tipo=SAIDA').set(cabecalho);

    // Agosto/2026: sobra positiva de 200000
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'ENTRADA',
        descricao: 'Salário agosto',
        valorEmCentavos: 300000,
        data: '2026-08-05',
        categoriaId: entradas.body[0].id,
      });
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'SAIDA',
        descricao: 'Contas agosto',
        valorEmCentavos: 100000,
        data: '2026-08-10',
        categoriaId: saidas.body[0].id,
      });

    // Setembro/2026: sobra negativa de -300000 (conta como 0 no acumulado)
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'ENTRADA',
        descricao: 'Salário setembro',
        valorEmCentavos: 100000,
        data: '2026-09-05',
        categoriaId: entradas.body[0].id,
      });
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'SAIDA',
        descricao: 'Contas setembro',
        valorEmCentavos: 400000,
        data: '2026-09-10',
        categoriaId: saidas.body[0].id,
      });

    // Mês atual (outubro/2026): sobra positiva de 50000
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'ENTRADA',
        descricao: 'Salário outubro',
        valorEmCentavos: 100000,
        data: '2026-10-05',
        categoriaId: entradas.body[0].id,
      });
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'SAIDA',
        descricao: 'Contas outubro',
        valorEmCentavos: 50000,
        data: '2026-10-06',
        categoriaId: saidas.body[0].id,
      });

    const criada = await request(servidor)
      .put('/api/metas')
      .set(cabecalho)
      .send({ nome: 'Meta com progresso', valorAlvoEmCentavos: 400000 });
    await prisma.meta.update({
      where: { id: criada.body.id },
      data: { criadoEm: new Date('2026-08-01T00:00:00.000Z') },
    });

    const resposta = await request(servidor).get('/api/metas').set(cabecalho);
    expect(resposta.status).toBe(200);
    // acumulado = 200000 (agosto) + 0 (setembro negativo) + 50000 (outubro) = 250000
    expect(resposta.body.valorAcumuladoEmCentavos).toBe(250000);
    expect(resposta.body.progresso).toBe(62.5);
    expect(resposta.body.atingida).toBe(false);
  });
});
