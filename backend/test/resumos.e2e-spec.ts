import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { cadastrarUsuarioTeste, criarAppTeste, limparUsuariosTeste } from './utilitarios-e2e';

describe('Resumos (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    app = await criarAppTeste();
    token = (await cadastrarUsuarioTeste(app, 'resumo', '52998224725')).token; // salário 500000
    const servidor = app.getHttpServer();
    const cabecalho = { Authorization: `Bearer ${token}` };
    const entradas = await request(servidor).get('/api/categorias?tipo=ENTRADA').set(cabecalho);
    const saidas = await request(servidor).get('/api/categorias?tipo=SAIDA').set(cabecalho);
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'ENTRADA',
        descricao: 'Salário',
        valorEmCentavos: 500000,
        data: '2026-10-01',
        categoriaId: entradas.body[0].id,
      });
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'SAIDA',
        descricao: 'Aluguel',
        valorEmCentavos: 200000,
        data: '2026-10-02',
        categoriaId: saidas.body[0].id,
      });
    await request(servidor)
      .post('/api/lancamentos')
      .set(cabecalho)
      .send({
        tipo: 'SAIDA',
        descricao: 'Mercado',
        valorEmCentavos: 181000,
        data: '2026-10-03',
        categoriaId: saidas.body[1].id,
      });
  });

  afterAll(async () => {
    // Limpa aqui (não dentro de cada "it") para a limpeza rodar mesmo se alguma asserção falhar antes.
    await limparUsuariosTeste(
      'teste.resumo@exemplo.com',
      'teste.resumo-outro@exemplo.com',
      'teste.resumo-guardado-outro@exemplo.com',
      'teste.resumo-guardado-anual-outro@exemplo.com',
    );
    await app.close();
  });

  it('resumo mensal soma entradas e saídas automaticamente', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/mensal?mes=10&ano=2026')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({
      mes: 10,
      ano: 2026,
      totalEntradas: 500000,
      totalSaidas: 381000,
      sobra: 119000,
      salario: 500000,
      valorSugerido: 150000,
      percentualGuardado: 23.8,
      situacao: 'ABAIXO_DA_META',
      valorGuardadoEmCentavos: 0,
      percentualGuardadoManual: 0,
      situacaoGuardado: 'ABAIXO_DA_META',
    });
  });

  it('resumo mensal de um mês sem lançamentos vem zerado', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/mensal?mes=1&ano=2026')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(200);
    expect(resposta.body.totalEntradas).toBe(0);
    expect(resposta.body.totalSaidas).toBe(0);
    expect(resposta.body.sobra).toBe(0);
    expect(resposta.body.situacao).toBe('ABAIXO_DA_META');
  });

  it('resumo anual tem 12 meses e total, meses sem lançamento vêm com 0', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/anual?ano=2026')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(200);
    expect(resposta.body.meses.length).toBe(12);
    expect(resposta.body.meses[0]).toEqual({ mes: 1, entradas: 0, saidas: 0, sobra: 0, valorGuardadoEmCentavos: 0 });
    expect(resposta.body.meses[9]).toEqual({
      mes: 10,
      entradas: 500000,
      saidas: 381000,
      sobra: 119000,
      valorGuardadoEmCentavos: 0,
    });
    expect(resposta.body.total).toEqual({ entradas: 500000, saidas: 381000, sobra: 119000, valorGuardadoEmCentavos: 0 });
  });

  it('totais por categoria em ordem decrescente, só com valor > 0', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/mensal/categorias?mes=10&ano=2026&tipo=SAIDA')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(200);
    expect(resposta.body.length).toBe(2);
    expect(resposta.body[0].totalEmCentavos).toBe(200000);
    expect(resposta.body[1].totalEmCentavos).toBe(181000);

    const semSaidas = await request(app.getHttpServer())
      .get('/api/resumos/mensal/categorias?mes=1&ano=2026&tipo=SAIDA')
      .set('Authorization', `Bearer ${token}`);
    expect(semSaidas.body).toEqual([]);
  });

  it('comparativo de 3 anos em ordem crescente, terminando no ano atual', async () => {
    const anoAtual = new Date().getUTCFullYear();
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/comparativo-anos?quantidade=3')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(200);
    expect(resposta.body.length).toBe(3);
    expect(resposta.body[0].ano).toBeLessThan(resposta.body[2].ano);
    expect(resposta.body[2].ano).toBe(anoAtual);
  });

  it('comparativo de anos usa o padrão de 3 quando quantidade não é informada', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/comparativo-anos')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(200);
    expect(resposta.body.length).toBe(3);
  });

  describe('comparativo-anos: formato da resposta', () => {
    it('cada item só tem ano, entradas, saidas e sobra, sem valorGuardadoEmCentavos', async () => {
      const resposta = await request(app.getHttpServer())
        .get('/api/resumos/comparativo-anos?quantidade=2')
        .set('Authorization', `Bearer ${token}`);
      expect(resposta.status).toBe(200);
      expect(resposta.body.length).toBe(2);
      for (const item of resposta.body) {
        expect(Object.keys(item).sort()).toEqual(['ano', 'entradas', 'saidas', 'sobra']);
      }
      expect(resposta.body.some((item: { valorGuardadoEmCentavos?: number }) => 'valorGuardadoEmCentavos' in item)).toBe(
        false,
      );
    });

    it('aceita quantidade customizada dentro do limite (1 a 5)', async () => {
      const umAno = await request(app.getHttpServer())
        .get('/api/resumos/comparativo-anos?quantidade=1')
        .set('Authorization', `Bearer ${token}`);
      expect(umAno.status).toBe(200);
      expect(umAno.body.length).toBe(1);

      const cincoAnos = await request(app.getHttpServer())
        .get('/api/resumos/comparativo-anos?quantidade=5')
        .set('Authorization', `Bearer ${token}`);
      expect(cincoAnos.status).toBe(200);
      expect(cincoAnos.body.length).toBe(5);
    });

    it('recusa quantidade 0 (abaixo do limite)', async () => {
      const resposta = await request(app.getHttpServer())
        .get('/api/resumos/comparativo-anos?quantidade=0')
        .set('Authorization', `Bearer ${token}`);
      expect(resposta.status).toBe(400);
    });

    it('recusa quantidade 6 (acima do limite)', async () => {
      const resposta = await request(app.getHttpServer())
        .get('/api/resumos/comparativo-anos?quantidade=6')
        .set('Authorization', `Bearer ${token}`);
      expect(resposta.status).toBe(400);
    });
  });

  it('recusa mês 13', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/mensal?mes=13&ano=2026')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(400);
  });

  it('recusa ano além do permitido', async () => {
    const anoInvalido = new Date().getUTCFullYear() + 2;
    const resposta = await request(app.getHttpServer())
      .get(`/api/resumos/anual?ano=${anoInvalido}`)
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(400);
  });

  it('recusa quantidade fora do intervalo no comparativo', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/comparativo-anos?quantidade=6')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(400);
  });

  it('sem autenticação retorna 401', async () => {
    const resposta = await request(app.getHttpServer()).get('/api/resumos/mensal?mes=10&ano=2026');
    expect(resposta.status).toBe(401);
  });

  it('isola usuários: outro usuário não vê os lançamentos deste', async () => {
    const outro = await cadastrarUsuarioTeste(app, 'resumo-outro', '11144477735');
    const resposta = await request(app.getHttpServer())
      .get('/api/resumos/mensal?mes=10&ano=2026')
      .set('Authorization', `Bearer ${outro.token}`);
    expect(resposta.status).toBe(200);
    expect(resposta.body.totalEntradas).toBe(0);
    expect(resposta.body.totalSaidas).toBe(0);
  });

  describe('valor guardado manual (mês/ano)', () => {
    it('registra o valor guardado de um mês novo', async () => {
      const resposta = await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=5&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 100000 });
      expect(resposta.status).toBe(200);
      expect(resposta.body.valorGuardadoEmCentavos).toBe(100000);
      expect(resposta.body.percentualGuardadoManual).toBe(20);
      expect(resposta.body.situacaoGuardado).toBe('ABAIXO_DA_META');
    });

    it('registrar de novo no mesmo mês substitui o valor, não soma', async () => {
      await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=6&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 100000 });
      const resposta = await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=6&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 70000 });
      expect(resposta.status).toBe(200);
      expect(resposta.body.valorGuardadoEmCentavos).toBe(70000);
    });

    it('GET /resumos/mensal reflete o valor registrado nos 3 campos novos', async () => {
      await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=7&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 150000 });
      const resposta = await request(app.getHttpServer())
        .get('/api/resumos/mensal?mes=7&ano=2026')
        .set('Authorization', `Bearer ${token}`);
      expect(resposta.status).toBe(200);
      expect(resposta.body.valorGuardadoEmCentavos).toBe(150000);
      expect(resposta.body.percentualGuardadoManual).toBe(30);
      expect(resposta.body.situacaoGuardado).toBe('META_ATINGIDA');
    });

    it('mês sem registro vem com valorGuardadoEmCentavos zerado', async () => {
      const resposta = await request(app.getHttpServer())
        .get('/api/resumos/mensal?mes=8&ano=2026')
        .set('Authorization', `Bearer ${token}`);
      expect(resposta.status).toBe(200);
      expect(resposta.body.valorGuardadoEmCentavos).toBe(0);
      expect(resposta.body.percentualGuardadoManual).toBe(0);
    });

    it('não influencia os campos automáticos de sobra (lançamentos continuam batendo sozinhos)', async () => {
      await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=10&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 999000 });
      const resposta = await request(app.getHttpServer())
        .get('/api/resumos/mensal?mes=10&ano=2026')
        .set('Authorization', `Bearer ${token}`);
      expect(resposta.status).toBe(200);
      expect(resposta.body.totalEntradas).toBe(500000);
      expect(resposta.body.totalSaidas).toBe(381000);
      expect(resposta.body.sobra).toBe(119000);
      expect(resposta.body.percentualGuardado).toBe(23.8);
      expect(resposta.body.situacao).toBe('ABAIXO_DA_META');
      expect(resposta.body.valorGuardadoEmCentavos).toBe(999000);
    });

    it('recusa valor negativo', async () => {
      const resposta = await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=9&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: -100 });
      expect(resposta.status).toBe(400);
    });

    it('recusa valor decimal', async () => {
      const resposta = await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=9&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 10.5 });
      expect(resposta.status).toBe(400);
    });

    it('recusa valor em string', async () => {
      const resposta = await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=9&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 'abc' });
      expect(resposta.status).toBe(400);
    });

    it('aceita zero (reset)', async () => {
      const resposta = await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=9&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 0 });
      expect(resposta.status).toBe(200);
      expect(resposta.body.valorGuardadoEmCentavos).toBe(0);
    });

    it('RN07: usuário B não vê nem afeta o valor guardado do usuário A', async () => {
      await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=11&ano=2026')
        .set('Authorization', `Bearer ${token}`)
        .send({ valorEmCentavos: 200000 });

      const outro = await cadastrarUsuarioTeste(app, 'resumo-guardado-outro', '15350946056');
      const respostaOutroGet = await request(app.getHttpServer())
        .get('/api/resumos/mensal?mes=11&ano=2026')
        .set('Authorization', `Bearer ${outro.token}`);
      expect(respostaOutroGet.body.valorGuardadoEmCentavos).toBe(0);

      await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=11&ano=2026')
        .set('Authorization', `Bearer ${outro.token}`)
        .send({ valorEmCentavos: 1 });

      const respostaA = await request(app.getHttpServer())
        .get('/api/resumos/mensal?mes=11&ano=2026')
        .set('Authorization', `Bearer ${token}`);
      expect(respostaA.body.valorGuardadoEmCentavos).toBe(200000);
    });

    it('sem autenticação retorna 401', async () => {
      const resposta = await request(app.getHttpServer())
        .put('/api/resumos/mensal/guardado?mes=9&ano=2026')
        .send({ valorEmCentavos: 1000 });
      expect(resposta.status).toBe(401);
    });
  });

  describe('valor guardado manual no resumo anual', () => {
    it('soma no total e reflete em cada mês, sem mexer na sobra automática', async () => {
      const servidor = app.getHttpServer();
      const cabecalho = { Authorization: `Bearer ${token}` };
      await request(servidor).put('/api/resumos/mensal/guardado?mes=2&ano=2026').set(cabecalho).send({ valorEmCentavos: 80000 });
      await request(servidor).put('/api/resumos/mensal/guardado?mes=3&ano=2026').set(cabecalho).send({ valorEmCentavos: 120000 });
      await request(servidor).put('/api/resumos/mensal/guardado?mes=4&ano=2026').set(cabecalho).send({ valorEmCentavos: 0 });

      const resposta = await request(servidor).get('/api/resumos/anual?ano=2026').set(cabecalho);
      expect(resposta.status).toBe(200);

      expect(resposta.body.meses[1]).toEqual({ mes: 2, entradas: 0, saidas: 0, sobra: 0, valorGuardadoEmCentavos: 80000 });
      expect(resposta.body.meses[2]).toEqual({ mes: 3, entradas: 0, saidas: 0, sobra: 0, valorGuardadoEmCentavos: 120000 });
      expect(resposta.body.meses[3]).toEqual({ mes: 4, entradas: 0, saidas: 0, sobra: 0, valorGuardadoEmCentavos: 0 });

      // Mês sem nenhum registro continua com 0
      expect(resposta.body.meses[0].valorGuardadoEmCentavos).toBe(0);

      // Soma dos 12 meses: 80000 (mes 2) + 120000 (mes 3) + demais já registrados em outros testes (5,6,7,9,10,11)
      const somaEsperada = resposta.body.meses.reduce(
        (soma: number, mes: { valorGuardadoEmCentavos: number }) => soma + mes.valorGuardadoEmCentavos,
        0,
      );
      expect(resposta.body.total.valorGuardadoEmCentavos).toBe(somaEsperada);

      // Campos automáticos permanecem calculados só a partir dos lançamentos
      expect(resposta.body.meses[9]).toEqual({
        mes: 10,
        entradas: 500000,
        saidas: 381000,
        sobra: 119000,
        valorGuardadoEmCentavos: 999000,
      });
      expect(resposta.body.total.entradas).toBe(500000);
      expect(resposta.body.total.saidas).toBe(381000);
      expect(resposta.body.total.sobra).toBe(119000);
    });

    it('RN07: usuário B não vê o valor guardado do usuário A no resumo anual', async () => {
      const outro = await cadastrarUsuarioTeste(app, 'resumo-guardado-anual-outro', '93580283197');
      const resposta = await request(app.getHttpServer())
        .get('/api/resumos/anual?ano=2026')
        .set('Authorization', `Bearer ${outro.token}`);
      expect(resposta.status).toBe(200);
      expect(resposta.body.total.valorGuardadoEmCentavos).toBe(0);
      for (const mes of resposta.body.meses) {
        expect(mes.valorGuardadoEmCentavos).toBe(0);
      }
    });
  });
});
