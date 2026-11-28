import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { cadastrarUsuarioTeste, criarAppTeste, limparUsuariosTeste } from './utilitarios-e2e';

describe('Categorias (e2e)', () => {
  let app: INestApplication;
  let tokenA: string;
  let tokenB: string;
  let usuarioAId: string;

  beforeAll(async () => {
    app = await criarAppTeste();
    const usuarioA = await cadastrarUsuarioTeste(app, 'cat-a', '52998224725');
    tokenA = usuarioA.token;
    usuarioAId = usuarioA.id;
    tokenB = (await cadastrarUsuarioTeste(app, 'cat-b', '11144477735')).token;
  });

  afterAll(async () => {
    // A exclusão do usuário cascateia categorias e lançamentos criados nos testes.
    await limparUsuariosTeste('teste.cat-a@exemplo.com', 'teste.cat-b@exemplo.com');
    await app.close();
  });

  it('lista as 8 categorias padrão de saída', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/categorias?tipo=SAIDA')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(resposta.status).toBe(200);
    const padroes = resposta.body.filter((categoria: { padrao: boolean }) => categoria.padrao);
    expect(padroes.length).toBe(8);
  });

  it('cria categoria própria, recusa duplicada e esconde de outro usuário', async () => {
    const criada = await request(app.getHttpServer())
      .post('/api/categorias')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Pets', tipo: 'SAIDA', icone: 'paw-print' });
    expect(criada.status).toBe(201);
    expect(criada.body.padrao).toBe(false);

    const duplicada = await request(app.getHttpServer())
      .post('/api/categorias')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Pets', tipo: 'SAIDA', icone: 'paw-print' });
    expect(duplicada.status).toBe(409);
    expect(duplicada.body.codigo).toBe('CATEGORIA_JA_EXISTE');

    const exclusaoPorOutro = await request(app.getHttpServer())
      .delete(`/api/categorias/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(exclusaoPorOutro.status).toBe(404);
  });

  it('não exclui categoria padrão', async () => {
    const lista = await request(app.getHttpServer())
      .get('/api/categorias?tipo=ENTRADA')
      .set('Authorization', `Bearer ${tokenA}`);
    const resposta = await request(app.getHttpServer())
      .delete(`/api/categorias/${lista.body[0].id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(resposta.status).toBe(404);
  });

  it('exclui categoria própria sem lançamentos', async () => {
    const criada = await request(app.getHttpServer())
      .post('/api/categorias')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Para excluir', tipo: 'SAIDA', icone: 'trash' });
    expect(criada.status).toBe(201);

    const resposta = await request(app.getHttpServer())
      .delete(`/api/categorias/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(resposta.status).toBe(204);
  });

  it('não exclui categoria com lançamentos (409 CATEGORIA_EM_USO)', async () => {
    const criada = await request(app.getHttpServer())
      .post('/api/categorias')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ nome: 'Com lançamento', tipo: 'SAIDA', icone: 'receipt' });
    expect(criada.status).toBe(201);

    // O módulo de lançamentos ainda não existe (próxima tarefa), então o lançamento
    // de apoio para este teste é criado direto pelo Prisma.
    const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
    try {
      await prisma.lancamento.create({
        data: {
          tipo: 'SAIDA',
          descricao: 'Lançamento de teste',
          valorEmCentavos: 1000,
          mes: 1,
          ano: 2026,
          data: new Date('2026-01-10'),
          categoriaId: criada.body.id,
          usuarioId: usuarioAId,
        },
      });
    } finally {
      await prisma.$disconnect();
    }

    const resposta = await request(app.getHttpServer())
      .delete(`/api/categorias/${criada.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(resposta.status).toBe(409);
    expect(resposta.body.codigo).toBe('CATEGORIA_EM_USO');
  });
});
