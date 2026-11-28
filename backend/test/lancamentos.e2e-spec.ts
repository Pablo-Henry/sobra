import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { cadastrarUsuarioTeste, criarAppTeste, limparUsuariosTeste } from './utilitarios-e2e';

describe('Lançamentos (e2e)', () => {
  let app: INestApplication;
  let tokenA: string;
  let tokenB: string;
  let categoriaSaidaId: string;
  let categoriaSaidaOutroTipoDoUsuarioB: string;
  let categoriaEntradaId: string;

  beforeAll(async () => {
    app = await criarAppTeste();
    tokenA = (await cadastrarUsuarioTeste(app, 'lanc-a', '52998224725')).token;
    tokenB = (await cadastrarUsuarioTeste(app, 'lanc-b', '11144477735')).token;

    const saidas = await request(app.getHttpServer())
      .get('/api/categorias?tipo=SAIDA')
      .set('Authorization', `Bearer ${tokenA}`);
    const entradas = await request(app.getHttpServer())
      .get('/api/categorias?tipo=ENTRADA')
      .set('Authorization', `Bearer ${tokenA}`);
    categoriaSaidaId = saidas.body[0].id;
    categoriaEntradaId = entradas.body[0].id;

    const categoriaPropriaB = await request(app.getHttpServer())
      .post('/api/categorias')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ nome: 'Só de B', tipo: 'SAIDA', icone: 'lock' });
    categoriaSaidaOutroTipoDoUsuarioB = categoriaPropriaB.body.id;
  });

  afterAll(async () => {
    await limparUsuariosTeste('teste.lanc-a@exemplo.com', 'teste.lanc-b@exemplo.com');
    await app.close();
  });

  function criarSaida(token: string, corpo: Record<string, unknown>) {
    return request(app.getHttpServer())
      .post('/api/lancamentos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        tipo: 'SAIDA',
        descricao: 'Mercado',
        valorEmCentavos: 12000,
        mes: 10,
        ano: 2026,
        data: '2026-10-05',
        categoriaId: categoriaSaidaId,
        ...corpo,
      });
  }

  it('cria entrada e saída', async () => {
    const saida = await criarSaida(tokenA, {});
    expect(saida.status).toBe(201);
    expect(saida.body.tipo).toBe('SAIDA');
    expect(saida.body.categoria.id).toBe(categoriaSaidaId);

    const entrada = await request(app.getHttpServer())
      .post('/api/lancamentos')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        tipo: 'ENTRADA',
        descricao: 'Salário',
        valorEmCentavos: 500000,
        mes: 10,
        ano: 2026,
        data: '2026-10-01',
        categoriaId: categoriaEntradaId,
      });
    expect(entrada.status).toBe(201);
    expect(entrada.body.tipo).toBe('ENTRADA');
  });

  it('lista com filtro de mês, ano e tipo e pagina 20 por página', async () => {
    const lista = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=SAIDA&mes=10&ano=2026')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(lista.status).toBe(200);
    expect(lista.body.tamanhoPagina).toBe(20);
    expect(lista.body.pagina).toBe(1);
    expect(lista.body.totalItens).toBeGreaterThanOrEqual(1);
    expect(lista.body.itens[0].data).toBe('2026-10-05');

    const outroMes = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=SAIDA&mes=1&ano=2026')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(outroMes.body.totalItens).toBe(0);

    const outroTipo = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=ENTRADA&mes=10&ano=2026')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(outroTipo.body.totalItens).toBeGreaterThanOrEqual(1);
  });

  it('pagina 20 lançamentos por página, ordenando do mais recente para o mais antigo', async () => {
    for (let dia = 10; dia <= 30; dia++) {
      const diaFormatado = String(dia).padStart(2, '0');
      await criarSaida(tokenA, { descricao: `Compra ${dia}`, mes: 11, ano: 2026, data: `2026-11-${diaFormatado}` });
    }
    const paginaUm = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=SAIDA&mes=11&ano=2026&pagina=1')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(paginaUm.body.totalItens).toBe(21);
    expect(paginaUm.body.totalPaginas).toBe(2);
    expect(paginaUm.body.itens.length).toBe(20);
    expect(paginaUm.body.itens[0].data).toBe('2026-11-30');

    const paginaDois = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=SAIDA&mes=11&ano=2026&pagina=2')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(paginaDois.body.itens.length).toBe(1);
  });

  it('recusa HTML na descrição com CONTEUDO_NAO_PERMITIDO', async () => {
    const resposta = await criarSaida(tokenA, { descricao: '<script>alert(1)</script>' });
    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('CONTEUDO_NAO_PERMITIDO');
  });

  it('recusa categoria de outro tipo', async () => {
    const resposta = await criarSaida(tokenA, { categoriaId: categoriaEntradaId });
    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('VALIDACAO_FALHOU');
  });

  it('recusa categoria de outro usuário', async () => {
    const resposta = await criarSaida(tokenA, { categoriaId: categoriaSaidaOutroTipoDoUsuarioB });
    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('VALIDACAO_FALHOU');
  });

  it('recusa usuarioId no corpo', async () => {
    const resposta = await criarSaida(tokenA, { usuarioId: 'qualquer' });
    expect(resposta.status).toBe(400);
  });

  it('recusa data fora do intervalo', async () => {
    const resposta = await criarSaida(tokenA, { data: '1999-12-31' });
    expect(resposta.status).toBe(400);
  });

  it('isola usuários: B não lê, edita nem exclui o lançamento de A', async () => {
    const criada = await criarSaida(tokenA, { descricao: 'Privado', mes: 12, ano: 2026, data: '2026-12-01' });
    const id = criada.body.id;

    const edicao = await request(app.getHttpServer())
      .patch(`/api/lancamentos/${id}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ valorEmCentavos: 1 });
    expect(edicao.status).toBe(404);

    const exclusao = await request(app.getHttpServer())
      .delete(`/api/lancamentos/${id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(exclusao.status).toBe(404);

    const listaB = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=SAIDA&mes=12&ano=2026')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(listaB.body.totalItens).toBe(0);
  });

  it('edita e exclui o próprio lançamento', async () => {
    const criada = await criarSaida(tokenA, { descricao: 'Padaria', mes: 12, ano: 2026, data: '2026-12-02' });

    const edicao = await request(app.getHttpServer())
      .patch(`/api/lancamentos/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ valorEmCentavos: 1500 });
    expect(edicao.status).toBe(200);
    expect(edicao.body.valorEmCentavos).toBe(1500);

    const exclusao = await request(app.getHttpServer())
      .delete(`/api/lancamentos/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(exclusao.status).toBe(204);

    const buscaAposExclusao = await request(app.getHttpServer())
      .patch(`/api/lancamentos/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ valorEmCentavos: 1 });
    expect(buscaAposExclusao.status).toBe(404);
  });

  it('recusa editar para categoria de outro tipo', async () => {
    const criada = await criarSaida(tokenA, { descricao: 'Para editar', mes: 12, ano: 2026, data: '2026-12-03' });
    const edicao = await request(app.getHttpServer())
      .patch(`/api/lancamentos/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ categoriaId: categoriaEntradaId });
    expect(edicao.status).toBe(400);
  });

  it('recusa PATCH sem nenhum campo', async () => {
    const criada = await criarSaida(tokenA, { descricao: 'Vazio', mes: 12, ano: 2026, data: '2026-12-04' });
    const edicao = await request(app.getHttpServer())
      .patch(`/api/lancamentos/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({});
    expect(edicao.status).toBe(400);
  });

  it('recusa PATCH com mes/ano no corpo (campo não existe mais no DTO, forbidNonWhitelisted rejeita)', async () => {
    const criada = await criarSaida(tokenA, { descricao: 'Imutável', mes: 12, ano: 2026, data: '2026-12-05' });
    const edicao = await request(app.getHttpServer())
      .patch(`/api/lancamentos/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ mes: 1 });
    expect(edicao.status).toBe(400);

    const confirmacao = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=SAIDA&mes=12&ano=2026')
      .set('Authorization', `Bearer ${tokenA}`);
    const aindaEmDezembro = confirmacao.body.itens.find((item: { id: string }) => item.id === criada.body.id);
    expect(aindaEmDezembro).toBeDefined();
  });

  it('mes/ano decidem o período contado, independente do mês da data informativa', async () => {
    const criada = await criarSaida(tokenA, {
      descricao: 'Comprado em novembro, contado em dezembro',
      mes: 12,
      ano: 2026,
      data: '2026-11-21',
    });
    expect(criada.status).toBe(201);
    expect(criada.body.mes).toBe(12);
    expect(criada.body.ano).toBe(2026);
    expect(criada.body.data).toBe('2026-11-21');

    const noMesContado = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=SAIDA&mes=12&ano=2026')
      .set('Authorization', `Bearer ${tokenA}`);
    const encontradoEmDezembro = noMesContado.body.itens.find((item: { id: string }) => item.id === criada.body.id);
    expect(encontradoEmDezembro).toBeDefined();

    const noMesDaData = await request(app.getHttpServer())
      .get('/api/lancamentos?tipo=SAIDA&mes=11&ano=2026')
      .set('Authorization', `Bearer ${tokenA}`);
    const naoEncontradoEmNovembro = noMesDaData.body.itens.find((item: { id: string }) => item.id === criada.body.id);
    expect(naoEncontradoEmNovembro).toBeUndefined();

    const resumo = await request(app.getHttpServer())
      .get('/api/resumos/mensal?mes=12&ano=2026')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(resumo.body.totalSaidas).toBeGreaterThanOrEqual(12000);
  });

  it('aceita lançamento sem data (só informativa, opcional)', async () => {
    const resposta = await criarSaida(tokenA, { descricao: 'Sem data da compra', mes: 10, ano: 2026, data: undefined });
    expect(resposta.status).toBe(201);
    expect(resposta.body.data).toBeNull();
    expect(resposta.body.mes).toBe(10);
    expect(resposta.body.ano).toBe(2026);
  });
});
