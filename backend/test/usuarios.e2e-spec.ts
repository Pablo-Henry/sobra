import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { cadastrarUsuarioTeste, criarAppTeste, limparUsuariosTeste } from './utilitarios-e2e';

describe('Usuários (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    app = await criarAppTeste();
    token = (await cadastrarUsuarioTeste(app, 'perfil', '52998224725')).token;
  });
  afterAll(async () => {
    // Limpa o usuário fixo criado aqui para a suíte poder rodar de novo sem 409.
    await limparUsuariosTeste('teste.perfil@exemplo.com');
    await app.close();
  });

  it('exige token', async () => {
    const resposta = await request(app.getHttpServer()).get('/api/usuarios/eu');
    expect(resposta.status).toBe(401);
    expect(resposta.body.codigo).toBe('SESSAO_EXPIRADA');
  });

  it('devolve o perfil com idade calculada', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/api/usuarios/eu')
      .set('Authorization', `Bearer ${token}`);
    expect(resposta.status).toBe(200);
    expect(typeof resposta.body.idade).toBe('number');
    expect(resposta.body.senhaHash).toBeUndefined();
  });

  it('atualiza o salário e recusa alteração de e-mail', async () => {
    const atualizado = await request(app.getHttpServer())
      .patch('/api/usuarios/eu')
      .set('Authorization', `Bearer ${token}`)
      .send({ salarioEmCentavos: 650000 });
    expect(atualizado.status).toBe(200);
    expect(atualizado.body.salarioEmCentavos).toBe(650000);

    const comEmail = await request(app.getHttpServer())
      .patch('/api/usuarios/eu')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'novo@exemplo.com' });
    expect(comEmail.status).toBe(400);
  });

  it('recusa corpo vazio', async () => {
    const resposta = await request(app.getHttpServer())
      .patch('/api/usuarios/eu')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('VALIDACAO_FALHOU');
  });
});
