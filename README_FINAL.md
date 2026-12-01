# AssetTracker API

[![CI - Quality, Build and Tests](https://github.com/SamuelDetone/AssetTracker_API/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/SamuelDetone/AssetTracker_API/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue.svg)

API REST para gerenciamento de ativos financeiros, investidores e carteiras. O projeto adapta o tema original de Pokémons para o domínio de investimentos, mantendo os requisitos acadêmicos de arquitetura, persistência, segurança, testes, conteinerização, integração contínua e deploy.

## Links do projeto

- **API em produção:** [assettracker-api-xjwa.onrender.com](https://assettracker-api-xjwa.onrender.com)
- **Documentação Swagger:** [assettracker-api-xjwa.onrender.com/api/docs](https://assettracker-api-xjwa.onrender.com/api/docs)
- **Health check:** [assettracker-api-xjwa.onrender.com/health](https://assettracker-api-xjwa.onrender.com/health)
- **Pipeline CI:** [GitHub Actions](https://github.com/SamuelDetone/AssetTracker_API/actions)

> O plano gratuito do Render pode levar alguns segundos para responder depois de um período sem acessos.

## Funcionalidades

- CRUD de ativos financeiros locais.
- Busca de dados de mercado por ticker, com gateway desacoplado e fallback local.
- Cadastro de investidores e gerenciamento de carteira.
- Inclusão e remoção lógica de ativos da carteira.
- Cadastro, login, logout e renovação de sessão com JWT e Refresh Token em cookie `HttpOnly`.
- Autorização por papéis (`USER` e `ADMIN`) e proteção de rotas.
- Validação de payloads e variáveis de ambiente com Zod.
- Documentação interativa via Swagger/OpenAPI.
- Health check que confirma a conectividade com o banco de dados.

## Tecnologias utilizadas

- Node.js 20+ e TypeScript em modo strict.
- Express e Clean Architecture.
- PostgreSQL e Prisma ORM.
- Zod, bcryptjs, JWT, Helmet, CORS e Rate Limiting.
- Pino para logs estruturados com ocultação de dados sensíveis.
- Jest e Supertest para testes unitários e de integração.
- Docker, Docker Compose e GitHub Actions.
- Render para deploy da API e PostgreSQL gerenciado.

## Arquitetura

```txt
src/
├── domain/          # Entidades, contratos e regras de negócio
├── application/     # Casos de uso
├── infrastructure/  # Prisma, HTTP, autenticação, logs e provedores externos
└── main/            # Inicialização, rotas, factories e Swagger
```

As regras de negócio dependem de interfaces. Por isso, os repositórios Prisma e em memória podem ser usados sem alterar os casos de uso.

## Como executar localmente

### Pré-requisitos

- Node.js 20 ou superior.
- Docker Desktop em execução.
- Git.

### 1. Clone e configure o projeto

```bash
git clone https://github.com/SamuelDetone/AssetTracker_API.git
cd AssetTracker_API
npm install
Copy-Item .env.example .env
```

No macOS ou Linux, substitua o último comando por:

```bash
cp .env.example .env
```

Preencha `JWT_ACCESS_SECRET` e `JWT_REFRESH_SECRET` no arquivo `.env` com valores de pelo menos 32 caracteres.

### 2. Suba o banco e os serviços locais

```bash
docker compose up -d
npm run prisma:generate
npx prisma migrate deploy
```

Serviços disponíveis:

- API: `http://localhost:3333`
- Swagger: `http://localhost:3333/api/docs`
- Health check: `http://localhost:3333/health`
- Adminer: `http://localhost:8080`

Para acessar o Adminer, use `postgres` como servidor, `assettracker` como usuário, `assettracker` como senha e `assettracker_db` como banco, considerando os valores padrão do `.env.example`.

### 3. Execute em modo de desenvolvimento

```bash
npm run dev
```

## Testes e qualidade

```bash
# Lint e tipos
npm run lint
npm run typecheck

# Testes unitários
npm run test:unit

# Crie o banco de testes somente na primeira execução
docker compose exec postgres createdb -U assettracker assettracker_test

# Testes de integração
npm run test:integration

# Todos os testes
npm run test:all

# Build de produção
npm run build
```

Os testes verificam casos de uso, fluxo de autenticação, proteção RBAC, rate limiting, consulta de mercado, health check e operações protegidas de carteira.

## Docker para produção local

Defina os segredos JWT no `.env` e execute:

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

O `Dockerfile` utiliza múltiplos estágios para gerar uma imagem menor e executar a API sem privilégios de root. Ao iniciar, a aplicação aplica as migrations do Prisma antes de abrir o servidor.

## Endpoints principais

| Área | Exemplos de endpoints |
| --- | --- |
| Ativos | `GET/POST /api/v1/assets`, `GET/PUT/DELETE /api/v1/assets/:ticker` |
| Mercado | `GET /api/v1/market/search?ticker=AAPL` |
| Investidores | `POST /api/v1/investors`, `GET /api/v1/investors/:investorId/portfolio` |
| Carteira | `POST /api/v1/investors/:investorId/holdings`, `DELETE /api/v1/investors/:investorId/holdings/:holdingId` |
| Autenticação | `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh-token`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me` |
| Observabilidade | `GET /health` |

Os exemplos de payload, respostas, autenticação Bearer e códigos de erro estão disponíveis no Swagger.

## Segurança

- Senhas armazenadas com hash bcrypt.
- JWT Bearer Token para rotas protegidas.
- Refresh Token persistido e enviado em cookie `HttpOnly`.
- Controle de acesso por perfil (`USER` e `ADMIN`).
- Helmet, CORS e limitação de tentativas de login.
- Serialização sem exposição de senha, hash ou tokens.
- Logs estruturados que removem credenciais antes de registrar eventos.

## Integração contínua e deploy

A cada `push` ou Pull Request, o GitHub Actions instala dependências, executa lint, typecheck, migrations, testes com cobertura e build. Quando a verificação é aprovada na branch `main`, o Render pode realizar o deploy automático.

## Licença

ISC.
