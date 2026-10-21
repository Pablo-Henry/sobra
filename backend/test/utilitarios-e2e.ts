import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PrismaPg } from '@prisma/adapter-pg';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/configurar-app';
import { PrismaClient } from '../src/generated/prisma/client';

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

// Apaga do banco de teste os usuários cadastrados pelo próprio teste (por e-mail).
// Sem isso, rodar a suíte de novo falha com 409 porque os e-mails fixos já existem.
export async function limparUsuariosTeste(...emails: string[]): Promise<void> {
  if (emails.length === 0) {
    return;
  }
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    await prisma.usuario.deleteMany({ where: { email: { in: emails } } });
  } finally {
    await prisma.$disconnect();
  }
}
