import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { criarAppTeste } from './utilitarios-e2e';

describe('Autenticação (e2e)', () => {
  let app: INestApplication;
  const corpoValido = {
    nome: 'Maria Souza',
    dataNascimento: '1998-04-15',
    email: 'Maria@Exemplo.com',
    senha: 'Sobra@2026',
    telefone: '(11) 91234-5678',
    cpf: '529.982.247-25',
    salarioEmCentavos: 500000,
  };

  beforeAll(async () => { app = await criarAppTeste(); });
  afterAll(async () => { await app.close(); });

  it('cadastra, normaliza os dados e não devolve a senha', async () => {
    const resposta = await request(app.getHttpServer()).post('/api/auth/cadastro').send(corpoValido);
    expect(resposta.status).toBe(201);
    expect(resposta.body.tokenAcesso).toBeDefined();
    expect(resposta.body.usuario.email).toBe('maria@exemplo.com');
    expect(resposta.body.usuario.cpf).toBe('52998224725');
    expect(resposta.body.usuario.telefone).toBe('11912345678');
    expect(resposta.body.usuario.senhaHash).toBeUndefined();
  });

  it('recusa e-mail duplicado com 409', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/api/auth/cadastro')
      .send({ ...corpoValido, cpf: '11144477735' });
    expect(resposta.status).toBe(409);
    expect(resposta.body.codigo).toBe('EMAIL_JA_CADASTRADO');
  });

  it('recusa CPF inválido e senha fraca listando os campos', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/api/auth/cadastro')
      .send({ ...corpoValido, email: 'outra@exemplo.com', cpf: '52998224724', senha: 'Abc12345' });
    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('VALIDACAO_FALHOU');
    const campos = resposta.body.erros.map((erro: { campo: string }) => erro.campo);
    expect(campos).toEqual(expect.arrayContaining(['cpf', 'senha']));
  });

  it('recusa campos extras', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/api/auth/entrar')
      .send({ email: 'maria@exemplo.com', senha: 'Sobra@2026', admin: true });
    expect(resposta.status).toBe(400);
  });

  it('entra com credenciais certas e recusa as erradas com mensagem genérica', async () => {
    const certo = await request(app.getHttpServer())
      .post('/api/auth/entrar')
      .send({ email: 'maria@exemplo.com', senha: 'Sobra@2026' });
    expect(certo.status).toBe(200);
    const errado = await request(app.getHttpServer())
      .post('/api/auth/entrar')
      .send({ email: 'maria@exemplo.com', senha: 'Errada@123' });
    expect(errado.status).toBe(401);
    expect(errado.body.mensagem).toBe('E-mail ou senha inválidos.');
  });

  it('bloqueia a 6ª tentativa em 1 minuto com 429', async () => {
    let ultimoStatus = 0;
    for (let tentativa = 0; tentativa < 6; tentativa++) {
      const resposta = await request(app.getHttpServer())
        .post('/api/auth/entrar')
        .send({ email: 'ninguem@exemplo.com', senha: 'Errada@123' });
      ultimoStatus = resposta.status;
    }
    expect(ultimoStatus).toBe(429);
  });
});
