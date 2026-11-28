import { INestApplication } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import request from 'supertest';
import { PrismaClient } from '../src/generated/prisma/client';
import { cadastrarUsuarioTeste, criarAppTeste, limparUsuariosTeste } from './utilitarios-e2e';

// Cria um lançamento de ENTRADA no mês/ano corrente real, pra dar sobra suficiente aos testes de aporte
async function registrarEntradaNoMesAtual(app: INestApplication, token: string, valorEmCentavos: number) {
  const servidor = app.getHttpServer();
  const cabecalho = { Authorization: `Bearer ${token}` };
  const categorias = await request(servidor).get('/api/categorias?tipo=ENTRADA').set(cabecalho);
  const hoje = new Date();
  const ano = hoje.getUTCFullYear();
  const mes = hoje.getUTCMonth() + 1;
  const mesTexto = String(mes).padStart(2, '0');
  await request(servidor).post('/api/lancamentos').set(cabecalho).send({
    tipo: 'ENTRADA',
    descricao: 'Entrada para teste de aporte',
    valorEmCentavos,
    mes,
    ano,
    data: `${ano}-${mesTexto}-01`,
    categoriaId: categorias.body[0].id,
  });
}

describe('Metas (e2e)', () => {
  let app: INestApplication;
  let tokenA: string;
  let tokenB: string;
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

  beforeAll(async () => {
    app = await criarAppTeste();
    tokenA = (await cadastrarUsuarioTeste(app, 'meta-a', '52998224725')).token;
    tokenB = (await cadastrarUsuarioTeste(app, 'meta-b', '11144477735')).token;

    // Aporte na Meta consome a sobra do mês corrente real, então cada usuário precisa de uma
    // sobra grande o bastante pra cobrir todos os aportes feitos por ele ao longo desta suíte.
    await registrarEntradaNoMesAtual(app, tokenA, 5000000);
    await registrarEntradaNoMesAtual(app, tokenB, 5000000);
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

  it('recusa retirada em meta inexistente', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/api/metas/retirada')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ valorEmCentavos: 1000 });
    expect(resposta.status).toBe(404);
    expect(resposta.body.codigo).toBe('NAO_ENCONTRADO');
  });

  describe('limite de sobra do mês e retirada', () => {
    let tokenC: string;

    beforeAll(async () => {
      tokenC = (await cadastrarUsuarioTeste(app, 'meta-c', '15350946056')).token;
      await registrarEntradaNoMesAtual(app, tokenC, 500000);
      await request(app.getHttpServer())
        .put('/api/metas')
        .set('Authorization', `Bearer ${tokenC}`)
        .send({ nome: 'Reserva', valorAlvoEmCentavos: 1000000 });
    });

    afterAll(async () => {
      await limparUsuariosTeste('teste.meta-c@exemplo.com');
    });

    it('fluxo feliz: aporta dentro da sobra e depois retira parte do valor', async () => {
      const servidor = app.getHttpServer();
      const cabecalho = { Authorization: `Bearer ${tokenC}` };

      const aporte = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 300000 });
      expect(aporte.status).toBe(201);
      expect(aporte.body.valorAcumuladoEmCentavos).toBe(300000);

      const retirada = await request(servidor).post('/api/metas/retirada').set(cabecalho).send({ valorEmCentavos: 100000 });
      expect(retirada.status).toBe(201);
      expect(retirada.body.valorAcumuladoEmCentavos).toBe(200000);
      expect(retirada.body.atingidaAgora).toBe(false);
    });

    it('recusa aporte que estoura a sobra do mês, sem alterar o valor acumulado', async () => {
      const servidor = app.getHttpServer();
      const cabecalho = { Authorization: `Bearer ${tokenC}` };

      // Sobra do mês é 500000; o histórico de aportes da Meta soma 300000 - 100000 (retirada) = 200000;
      // disponível = 500000 - 200000 = 300000. Pedir mais que isso deve falhar.
      const estourou = await request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 350000 });
      expect(estourou.status).toBe(400);
      expect(estourou.body.codigo).toBe('VALIDACAO_FALHOU');

      const consultada = await request(servidor).get('/api/metas').set(cabecalho);
      expect(consultada.body.valorAcumuladoEmCentavos).toBe(200000);
    });

    it('recusa retirada acima do valor acumulado, sem alterar nada', async () => {
      const servidor = app.getHttpServer();
      const cabecalho = { Authorization: `Bearer ${tokenC}` };

      const resposta = await request(servidor).post('/api/metas/retirada').set(cabecalho).send({ valorEmCentavos: 999999 });
      expect(resposta.status).toBe(400);
      expect(resposta.body.codigo).toBe('VALIDACAO_FALHOU');

      const consultada = await request(servidor).get('/api/metas').set(cabecalho);
      expect(consultada.body.valorAcumuladoEmCentavos).toBe(200000);
    });

    it('retirada aceita valor exatamente igual ao acumulado, zerando a meta', async () => {
      const servidor = app.getHttpServer();
      const cabecalho = { Authorization: `Bearer ${tokenC}` };

      const resposta = await request(servidor).post('/api/metas/retirada').set(cabecalho).send({ valorEmCentavos: 200000 });
      expect(resposta.status).toBe(201);
      expect(resposta.body.valorAcumuladoEmCentavos).toBe(0);
      expect(resposta.body.progresso).toBe(0);
    });
  });

  // Regressão dos 2 Críticos achados pelo QA: condição de corrida em aportar/retirar permitia
  // estourar a sobra do mês e deixar o valorAcumuladoEmCentavos negativo sob concorrência.
  describe('concorrência: aportes e retiradas simultâneas não estouram os limites', () => {
    let tokenD: string;
    let tokenE: string;

    beforeAll(async () => {
      tokenD = (await cadastrarUsuarioTeste(app, 'meta-concorrencia-aporte', '98765432100')).token;
      tokenE = (await cadastrarUsuarioTeste(app, 'meta-concorrencia-retirada', '55566677720')).token;

      // D: sobra de exatamente R$1000 (100000 centavos) pra disputar 20 aportes de R$100
      await registrarEntradaNoMesAtual(app, tokenD, 100000);
      await request(app.getHttpServer())
        .put('/api/metas')
        .set('Authorization', `Bearer ${tokenD}`)
        .send({ nome: 'Meta concorrência aporte', valorAlvoEmCentavos: 10000000 });

      // E: sobra grande (só pra poder fazer o aporte inicial), meta já com R$1000 (100000 centavos)
      // acumulados, pra disputar 20 retiradas de R$100
      await registrarEntradaNoMesAtual(app, tokenE, 10000000);
      await request(app.getHttpServer())
        .put('/api/metas')
        .set('Authorization', `Bearer ${tokenE}`)
        .send({ nome: 'Meta concorrência retirada', valorAlvoEmCentavos: 10000000 });
      await request(app.getHttpServer())
        .post('/api/metas/aporte')
        .set('Authorization', `Bearer ${tokenE}`)
        .send({ valorEmCentavos: 100000 });
    });

    afterAll(async () => {
      await limparUsuariosTeste(
        'teste.meta-concorrencia-aporte@exemplo.com',
        'teste.meta-concorrencia-retirada@exemplo.com',
      );
    });

    it('20 aportes concorrentes de R$100 contra uma sobra de R$1000: só 10 passam e o acumulado nunca estoura', async () => {
      const servidor = app.getHttpServer();
      const cabecalho = { Authorization: `Bearer ${tokenD}` };

      const chamadas = [];
      for (let i = 0; i < 20; i++) {
        chamadas.push(request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 10000 }));
      }
      const respostas = await Promise.all(chamadas);

      const sucessos = respostas.filter((resposta) => resposta.status === 201);
      const falhas = respostas.filter((resposta) => resposta.status === 400);
      expect(sucessos.length).toBe(10);
      expect(falhas.length).toBe(10);

      const metaFinal = await request(servidor).get('/api/metas').set(cabecalho);
      expect(metaFinal.body.valorAcumuladoEmCentavos).toBe(100000);
    });

    it('20 retiradas concorrentes de R$100 numa meta com R$1000 acumulado: só 10 passam e o acumulado nunca fica negativo', async () => {
      const servidor = app.getHttpServer();
      const cabecalho = { Authorization: `Bearer ${tokenE}` };

      const chamadas = [];
      for (let i = 0; i < 20; i++) {
        chamadas.push(request(servidor).post('/api/metas/retirada').set(cabecalho).send({ valorEmCentavos: 10000 }));
      }
      const respostas = await Promise.all(chamadas);

      const sucessos = respostas.filter((resposta) => resposta.status === 201);
      const falhas = respostas.filter((resposta) => resposta.status === 400);
      expect(sucessos.length).toBe(10);
      expect(falhas.length).toBe(10);

      const metaFinal = await request(servidor).get('/api/metas').set(cabecalho);
      expect(metaFinal.body.valorAcumuladoEmCentavos).toBe(0);
    });

    it('20 aportes concorrentes de R$50 contra uma sobra de R$1000: zero 500, todos cabem no limite', async () => {
      const servidor = app.getHttpServer();
      const cabecalho = { Authorization: `Bearer ${tokenD}` };

      // Reaproveita o usuário D (já usado no teste anterior): soma mais R$1000 de sobra, dando
      // margem de exatamente R$1000 pra esta rodada de 20 aportes de R$50 (100 x 20 = 2000 já
      // aportados + registrados acima; este bloco soma outros 100000 de entrada pra abrir R$1000 novos).
      await registrarEntradaNoMesAtual(app, tokenD, 100000);

      const chamadas = [];
      for (let i = 0; i < 20; i++) {
        chamadas.push(request(servidor).post('/api/metas/aporte').set(cabecalho).send({ valorEmCentavos: 5000 }));
      }
      const respostas = await Promise.all(chamadas);

      const erros500 = respostas.filter((resposta) => resposta.status === 500);
      const sucessos = respostas.filter((resposta) => resposta.status === 201);
      const falhas = respostas.filter((resposta) => resposta.status === 400);

      // Achado do QA: sob isolamento serializable + retry, parte dessas respostas voltava 500.
      // Com o lock pessimista, cada transação espera a vez, então nunca deveria aparecer 500.
      expect(erros500.length).toBe(0);
      expect(sucessos.length + falhas.length).toBe(20);
      // 20 x R$50 = R$1000 cabe exatamente na nova margem, então todas deveriam ser aceitas
      expect(sucessos.length).toBe(20);
      expect(sucessos.length * 5000).toBeLessThanOrEqual(100000);

      const metaFinal = await request(servidor).get('/api/metas').set(cabecalho);
      expect(metaFinal.body.valorAcumuladoEmCentavos).toBe(200000);
    });
  });
});
