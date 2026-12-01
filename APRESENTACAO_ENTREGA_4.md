# Apresentação final — AssetTracker API

## 1. Visão geral

- API REST para gerenciamento de ativos financeiros, investidores e carteiras.
- Adaptação do projeto originalmente proposto para Pokémons ao domínio de investimentos.
- Organização em Clean Architecture com as camadas `domain`, `application`, `infrastructure` e `main`.

**Imagem sugerida:** tela inicial do Swagger em produção, mostrando os grupos de endpoints.

## 2. Funcionalidades implementadas

- CRUD de ativos locais por ticker.
- Consulta de mercado por ticker, com integração externa desacoplada por gateway e fallback local.
- Cadastro de investidores e inclusão de ativos em carteira.
- Listagem de carteira e remoção lógica de ativos, preservando histórico no banco.

**Imagem sugerida:** Swagger aberto na seção `Assets`, `Market` e `Investors`.

## 3. Segurança — Entrega 3

- Cadastro com senha criptografada usando bcrypt.
- Login com Access Token JWT e Refresh Token em cookie `HttpOnly`.
- Middleware que valida `Authorization: Bearer <token>`.
- Autorização RBAC com os perfis `USER` e `ADMIN`.
- Helmet, CORS, Rate Limiting e validações Zod.
- Logs Pino com tokens, cookies e senhas ocultados.

**Imagem sugerida:** resultado de testes de integração com respostas `401`, `403` e `429` sendo verificadas.

## 4. Testes automatizados

- Testes unitários isolam casos de uso com repositórios em memória.
- Testes de integração usam Supertest, Prisma e banco exclusivo de testes.
- Fluxos testados: cadastro, login, renovação, logout, RBAC, rate limiting, busca de mercado e carteira.
- A suíte mais recente executou **21 testes unitários** e **11 testes de integração**.

**Imagem sugerida:** terminal com `npm run test:all` concluído com sucesso ou o GitHub Actions verde.

## 5. Docker e integração contínua — Entrega 4

- Dockerfile com build em múltiplos estágios.
- Docker Compose para API, PostgreSQL e Adminer no ambiente local.
- Compose de produção com health check do PostgreSQL.
- GitHub Actions executa lint, typecheck, migrations, testes e build a cada push ou Pull Request.

**Imagem sugerida:** execução verde do workflow `CI - Quality, Build and Tests` no GitHub Actions.

## 6. Deploy em nuvem

- API publicada no Render com banco PostgreSQL gerenciado.
- Health check confirma a comunicação entre API e banco:
  - [Produção](https://assettracker-api-xjwa.onrender.com)
  - [Health check](https://assettracker-api-xjwa.onrender.com/health)
  - [Swagger público](https://assettracker-api-xjwa.onrender.com/api/docs)

**Imagem sugerida:** resposta `healthy` de `/health` e tela de deploy bem-sucedido no Render.

## 7. Adaptação da proposta e extras

| Proposta original | Adaptação no AssetTracker |
| --- | --- |
| Treinador | Investidor |
| Pokémon capturado | Ativo na carteira (`holding`) |
| Time de Pokémon | Carteira de investimentos |
| PokéAPI | Gateway de dados de mercado por ticker |

Funcionalidades adicionais além do escopo mínimo:

- Health check com estado do banco de dados.
- Logs estruturados e dados sensíveis mascarados.
- Fallback local para consulta de ativos quando o provedor externo estiver indisponível.
- Remoção lógica para preservar histórico da carteira.
- Swagger acessível tanto localmente quanto no ambiente público.

## Evidências visuais para anexar

1. Swagger público com os endpoints organizados.
2. GitHub Actions com execução verde.
3. Render mostrando `Deploy succeeded`.
4. Endpoint `/health` respondendo `healthy` e `database: connected`.
5. Terminal com a suíte de testes aprovada.
