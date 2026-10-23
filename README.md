# Sobra

Aplicação de controle de entradas e saídas de dinheiro: cadastro de lançamentos, categorias, metas de economia e resumos mensais/anuais. Back-end em NestJS + Prisma + PostgreSQL, front-end em Angular.

Especificação completa: [`ESPECIFICACAO.md`](ESPECIFICACAO.md). Contrato da API: [`docs/swagger/openapi.yaml`](docs/swagger/openapi.yaml).

## Pré-requisitos

- [Node.js](https://nodejs.org/) LTS (18 ou superior)
- [PostgreSQL](https://www.postgresql.org/) 14 ou superior, rodando localmente
- npm (instalado junto com o Node)

## 1. Banco de dados

Crie um banco vazio chamado `sobra` (o nome pode ser outro, desde que ajuste o `.env`):

```bash
psql -U postgres -c "CREATE DATABASE sobra;"
```

Para rodar os testes end-to-end do back-end, crie também um banco separado `sobra_teste` (usado só pelos testes, nunca pelo `start:dev`):

```bash
psql -U postgres -c "CREATE DATABASE sobra_teste;"
```

## 2. Back-end (NestJS)

```bash
cd backend
npm install
cp .env.exemplo .env
```

Abra o `.env` e confira `DATABASE_URL`, `JWT_SEGREDO` (troque por um valor longo e aleatório) e `ORIGEM_FRONTEND` (URL do front, `http://localhost:4200` em desenvolvimento).

Rode as migrations e o seed (categorias padrão do sistema):

```bash
npx prisma migrate dev
npx prisma db seed
```

Suba a API em modo desenvolvimento (recarrega sozinha a cada alteração):

```bash
npm run start:dev
```

A API sobe em `http://localhost:3000/api`.

### Testes do back-end

Os testes end-to-end usam um arquivo `.env.test` próprio (não versionado, igual ao `.env`), para rodar contra o banco `sobra_teste` sem tocar no banco de desenvolvimento. Antes de rodar `test:e2e` pela primeira vez:

```bash
cp .env.test.exemplo .env.test
```

Confira em `.env.test` se `DATABASE_URL` aponta para o banco `sobra_teste` criado no passo 1 (não para `sobra`) e troque `JWT_SEGREDO` por um valor aleatório (pode reusar o mesmo do `.env` principal).

```bash
npx tsc --noEmit      # checagem de tipos
npm run test          # testes unitários
npm run test:e2e      # testes end-to-end (usa o .env.test e o banco sobra_teste)
```

## 3. Front-end (Angular)

```bash
cd frontend
npm install
npm start             # equivalente a `ng serve`
```

O front sobe em `http://localhost:4200`. Não é preciso configurar nenhum `.env`: em desenvolvimento, `src/environments/environment.ts` já aponta para `http://localhost:3000/api`. Para apontar para outra URL de API, edite `urlApi` nesse arquivo (ou em `environment.production.ts`, usado pelo `ng build`).

### Testes do front-end

```bash
npm run test -- --watch=false   # testes unitários (Vitest)
npm run build                   # build de produção, também valida o projeto
```

## 4. Swagger

Com o back-end rodando, a documentação interativa fica em:

```
http://localhost:3000/api/docs
```

O JSON do contrato gerado pelo NestJS (deve bater com `docs/swagger/openapi.yaml`) fica em `http://localhost:3000/api/docs-json`.

Para testar rotas protegidas pela própria tela: faça login em `POST /auth/entrar` (ou cadastro em `POST /auth/cadastro`), copie o `tokenAcesso` da resposta, clique em **Authorize** no topo da página e cole o token (sem o prefixo `Bearer`, o Swagger adiciona sozinho).

## 5. Estrutura de pastas

```
financas/
├─ ESPECIFICACAO.md
├─ docs/
│  └─ swagger/openapi.yaml          # contrato de referência da API
├─ backend/                         # NestJS
│  ├─ .env.exemplo
│  ├─ prisma/
│  │  ├─ schema.prisma
│  │  └─ seed.ts                    # categorias padrão do sistema
│  └─ src/
│     ├─ main.ts                    # prefixo /api, ValidationPipe global, Swagger, CORS
│     ├─ comum/                     # mensagens de erro, decorators, validadores, filtro de exceções
│     ├─ autenticacao/              # cadastro, login, JWT
│     ├─ usuarios/                  # perfil do usuário logado
│     ├─ categorias/                # categorias padrão e próprias
│     ├─ lancamentos/               # entradas e saídas
│     ├─ resumos/                   # totais mensais, anuais e comparativo entre anos
│     └─ metas/                     # meta de economia opcional
└─ frontend/                        # Angular
   └─ src/
      ├─ styles/                    # tokens, tipografia e Bootstrap customizado
      └─ app/
         ├─ nucleo/                 # guards, interceptors, serviços (autenticação, tema, api)
         ├─ compartilhado/          # componentes, validadores e pipes reutilizáveis
         ├─ layout/                 # casca, barra lateral, navegação inferior
         └─ paginas/                # entrar, cadastro, painel, relatórios, perfil
```

Mais detalhes de arquitetura e regras de negócio em [`ESPECIFICACAO.md`](ESPECIFICACAO.md).
