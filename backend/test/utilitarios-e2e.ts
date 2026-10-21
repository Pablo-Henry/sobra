import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/configurar-app';

export async function criarAppTeste(): Promise<INestApplication> {
  const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = modulo.createNestApplication();
  configurarApp(app);
  await app.init();
  return app;
}

export async function cadastrarUsuarioTeste(app: INestApplication, sufixo: string, cpf: string) {
  const resposta = await request(app.getHttpServer())
    .post('/api/auth/cadastro')
    .send({
      nome: 'Pessoa Teste',
      dataNascimento: '1995-05-10',
      email: `teste.${sufixo}@exemplo.com`,
      senha: 'Sobra@2026',
      telefone: '11912345678',
      cpf: cpf,
      salarioEmCentavos: 500000,
    });
  return { token: resposta.body.tokenAcesso as string, id: resposta.body.usuario.id as string };
}
