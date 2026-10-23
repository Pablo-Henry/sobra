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

  it('aporte manual incrementa o valor acumulado e atualiza o progresso', async () => {
    const servidor = app.getHttpServer();
    const cabecalho = { Authorization: `Bearer ${tokenA}` };

    await request(servidor).put('/api/metas').set(cabecalho).send({ nome: 'Viagem', valorAlvoEmCentavos: 500000 });

    const primeiroAporte = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 150000 });
    expect(primeiroAporte.status).toBe(201);
    expect(primeiroAporte.body.valorAcumuladoEmCentavos).toBe(150000);
    expect(primeiroAporte.body.progresso).toBe(30);
    expect(primeiroAporte.body.atingida).toBe(false);
    expect(primeiroAporte.body.atingidaAgora).toBe(false);

    const segundoAporte = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 100000 });
    expect(segundoAporte.status).toBe(201);
    expect(segundoAporte.body.valorAcumuladoEmCentavos).toBe(250000);
    expect(segundoAporte.body.progresso).toBe(50);

    const consultada = await request(servidor).get('/api/metas').set(cabecalho);
    expect(consultada.body.valorAcumuladoEmCentavos).toBe(250000);
  });

  it('aporte que atinge 100% marca atingidaAgora como true só na vez que atinge', async () => {
    const servidor = app.getHttpServer();
    const cabecalho = { Authorization: `Bearer ${tokenA}` };

    await request(servidor).put('/api/metas').set(cabecalho).send({ nome: 'Carro', valorAlvoEmCentavos: 300000 });

    const abaixoDaMeta = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 200000 });
    expect(abaixoDaMeta.body.atingida).toBe(false);
    expect(abaixoDaMeta.body.atingidaAgora).toBe(false);

    const atingeAgora = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 100000 });
    expect(atingeAgora.body.progresso).toBe(100);
    expect(atingeAgora.body.atingida).toBe(true);
    expect(atingeAgora.body.atingidaAgora).toBe(true);

    // Aporte seguinte já estava atingida antes, então não é "agora"
    const depoisDeAtingida = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 10000 });
    expect(depoisDeAtingida.body.atingida).toBe(true);
    expect(depoisDeAtingida.body.atingidaAgora).toBe(false);
  });

  it('recusa aporte em meta inexistente', async () => {
    const semMeta = await request(app.getHttpServer())
      .post('/api/metas/aporte')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ valorEmCentavos: 10000 });
    expect(semMeta.status).toBe(404);
    expect(semMeta.body.codigo).toBe('NAO_ENCONTRADO');
  });

  it('recusa aporte com valor zero, negativo ou decimal', async () => {
    const servidor = app.getHttpServer();
    const cabecalho = { Authorization: `Bearer ${tokenA}` };

    const zero = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 0 });
    expect(zero.status).toBe(400);

    const negativo = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: -100 });
    expect(negativo.status).toBe(400);

    const decimal = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 10.5 });
    expect(decimal.status).toBe(400);
  });

  it('isolamento RN07: aporte de um usuário não afeta a meta de outro', async () => {
    const servidor = app.getHttpServer();
    await request(servidor)
      .put('/api/metas')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ nome: 'Meta da B', valorAlvoEmCentavos: 400000 });

    await request(servidor).post('/api/metas/aporte').set('Authorization', `Bearer ${tokenA}`).send({ valorEmCentavos: 50000 });

    const metaDeB = await request(servidor).get('/api/metas').set('Authorization', `Bearer ${tokenB}`);
    expect(metaDeB.body.valorAcumuladoEmCentavos).toBe(0);
  });

  it('substitui a meta existente e zera o valor acumulado', async () => {
    const servidor = app.getHttpServer();
    const cabecalho = { Authorization: `Bearer ${tokenA}` };

    await request(servidor).put('/api/metas').set(cabecalho).send({ nome: 'Viagem', valorAlvoEmCentavos: 500000 });
    await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 200000 });

    const substituida = await request(servidor)
      .put('/api/metas')
      .set(cabecalho)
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
});
