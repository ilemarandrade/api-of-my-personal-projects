# Graph Report - api  (2026-11-30)

## Corpus Check
- 37 files · ~9,021 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: .example 1, (none) 1)

## Summary
- 284 nodes · 458 edges · 29 communities (17 shown, 12 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 54 edges (avg confidence: 0.88)
- Token cost: 102,333 input · 0 output

## Graph Freshness
- Built from commit: `743ef894`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- devDependencies
- authControllers.ts
- request.ts
- Architecture Docs Concepts
- authServices.ts
- ESLint Config
- Runtime Deps and Email
- TypeScript Config
- NPM Scripts
- handleTraductions
- Prettier Config
- Diseño: API modular por proyecto + agente "Chef personal"
- routes.ts
- package.json
- try-agent.ts
- handleTraductions.ts
- Review Focus
- eslint@^8.41.0
- eslint-config-prettier@^8.8.0
- eslint-config-standard-with-typescript@^34.0.1
- eslint-plugin-n@^15.7.0
- nodemon@^2.0.20
- ts-node-dev@^2.0.0
- @types/bcrypt@^5.0.0
- @types/express@^4.16.1
- @types/multer@^2.3.0
- @types/nodemailer@^6.4.8
- model.ts
- tools/index.ts

## God Nodes (most connected - your core abstractions)
1. `handleTraductions()` - 25 edges
2. `Diseño: API modular por proyecto + agente "Chef personal"` - 15 edges
3. `Lang` - 14 edges
4. `compilerOptions` - 13 edges
5. `express` - 11 edges
6. `Task 3: Módulo chef con agente stub` - 10 edges
7. `Task 2: Migrar a `shared/` + `projects/wallet/`` - 9 edges
8. `scripts` - 8 edges
9. `runChefAgent()` - 7 edges
10. `IRequest` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Lo que queda al builder` --references--> `verifyUserToken()`  [INFERRED]
  docs/superpowers/specs/2026-11-30-chef-agent-modular-design.md → src/projects/wallet/middlewares/verify_user_token.ts
- `Esqueleto de `agent/` (lo implementa el usuario)` --references--> `runChefAgent()`  [INFERRED]
  docs/superpowers/specs/2026-11-30-chef-agent-modular-design.md → src/projects/chef/agent/agent.ts
- ``scripts/try-agent.ts`` --references--> `runChefAgent()`  [INFERRED]
  docs/superpowers/specs/2026-11-30-chef-agent-modular-design.md → src/projects/chef/agent/agent.ts
- `Task 3: Módulo chef con agente stub` --references--> `getSystemPrompt()`  [INFERRED]
  docs/superpowers/plans/2026-11-30-modular-projects-chef.md → src/projects/chef/agent/prompt.ts
- `Task 2: Migrar a `shared/` + `projects/wallet/`` --references--> `login()`  [INFERRED]
  docs/superpowers/plans/2026-11-30-modular-projects-chef.md → src/projects/wallet/controllers/authControllers.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Layered request pipeline (routes, middleware, controllers, services contract)** — claude_v1_routes, claude_verify_user_token, claude_thin_controllers, claude_services_contract, claude_iresponseservices [EXTRACTED 1.00]
- **Wallet data model** — claude_user_model, claude_account_model, claude_embedded_movements, claude_compensating_movement [EXTRACTED 1.00]

## Communities (29 total, 12 thin omitted)

### Community 0 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, eslint-plugin-import@^2.27.5, eslint-plugin-promise@^6.1.1, prettier@^2.8.8, @types/cors@^2.8.13, @types/jsonwebtoken@^9.0.2, typescript@^5.0.4, @typescript-eslint/eslint-plugin@^5.59.6 (+7 more)

### Community 1 - "authControllers.ts"
Cohesion: 0.12
Nodes (11): Task 2: Migrar a `shared/` + `projects/wallet/`, jsonwebtoken@^9.0.0, express, jsonwebtoken, app, login(), user_information(), initWallet() (+3 more)

### Community 2 - "request.ts"
Cohesion: 0.14
Nodes (22): Task 3: Módulo chef con agente stub, Capas, Endpoint, Esqueleto de `agent/` (lo implementa el usuario), LangSmith, Módulo chef, `scripts/try-agent.ts`, ChefAgentInput (+14 more)

### Community 3 - "Architecture Docs Concepts"
Cohesion: 0.10
Nodes (19): Account collection (linked by user_id), CLAUDE.md (API guidance), Embedded movements array (newest first, remaining_balance), Required .env configuration (MONGO_URL, PORT, SECRET_JWT, email creds), formatNumberDecimal utility, Gmail SMTP via nodemailer, graphify knowledge-graph usage rules, i18n via handleTraductions(lang).t() (+11 more)

### Community 4 - "authServices.ts"
Cohesion: 0.14
Nodes (17): bcrypt@^5.1.0, bcrypt, IRecoverPassword, recoveryPassword, IUser, User, UserSchema, createUser() (+9 more)

### Community 5 - "ESLint Config"
Cohesion: 0.14
Nodes (13): env, browser, es2021, extends, overrides, parserOptions, ecmaVersion, sourceType (+5 more)

### Community 6 - "Runtime Deps and Email"
Cohesion: 0.11
Nodes (18): dependencies, cors@^2.8.5, express@^4.18.2, langchain@^1.6.8, @langchain/core@^1.5.1, @langchain/openai@^1.8.5, moment@^2.29.4, mongoose@^6.9.0 (+10 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.13
Nodes (14): compilerOptions, allowUnreachableCode, esModuleInterop, lib, module, moduleResolution, noUnusedLocals, noUnusedParameters (+6 more)

### Community 8 - "NPM Scripts"
Cohesion: 0.25
Nodes (8): scripts, build, chef:try, dev, format, lint, lint-fix, start

### Community 9 - "handleTraductions"
Cohesion: 0.13
Nodes (21): Account, IAccount, IMovements, SchemaAccount, forgotPassword(), updateUser(), check_balance(), delete_movement() (+13 more)

### Community 10 - "Prettier Config"
Cohesion: 0.40
Nodes (4): semi, singleQuote, tabWidth, trailingComma

### Community 11 - "Diseño: API modular por proyecto + agente "Chef personal""
Cohesion: 0.11
Nodes (17): Anti-objetivos (sería un fracaso aunque funcione), Calls del diseñador (revisables), Decisiones (del usuario), Dependencias nuevas, Despliegue: Railway, Diseño: API modular por proyecto + agente "Chef personal", Enfoques considerados, Estructura objetivo (+9 more)

### Community 12 - "routes.ts"
Cohesion: 0.23
Nodes (10): express-rate-limit@^8.7.5, multer@^2.5.0, express-rate-limit, multer, ALLOWED_MIME_TYPES, limiter, router, translate() (+2 more)

### Community 13 - "package.json"
Cohesion: 0.18
Nodes (10): author, description, engines, node, keywords, license, main, name (+2 more)

### Community 14 - "try-agent.ts"
Cohesion: 0.29
Nodes (4): dotenv@^16.0.3, dotenv, [imagePath, preferences], MIME_BY_EXTENSION

### Community 15 - "handleTraductions.ts"
Cohesion: 0.52
Nodes (4): en, es, TypesTraductions, traductions

### Community 16 - "Review Focus"
Cohesion: 0.40
Nodes (4): API modular + Chef personal — Plan de implementación, Global Constraints, Review Focus, Task 1: Tooling — NodeNext, dependencias, scripts y Railway

## Knowledge Gaps
- **9 isolated node(s):** `standard-with-typescript`, `eslint:recommended`, `plugin:prettier/recommended`, `formatNumberDecimal utility`, `graphify knowledge-graph usage rules` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 98 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `express` connect `authControllers.ts` to `request.ts`, `routes.ts`, `package.json`, `Runtime Deps and Email`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `handleTraductions()` (e.g. with `Review Focus` and `Task 2: Migrar a `shared/` + `projects/wallet/``) actually correct?**
  _`handleTraductions()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `standard-with-typescript`, `eslint:recommended`, `plugin:prettier/recommended` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `handleTraductions()` connect `handleTraductions` to `authControllers.ts`, `request.ts`, `authServices.ts`, `routes.ts`, `handleTraductions.ts`, `Review Focus`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Lang` (e.g. with `Task 2: Migrar a `shared/` + `projects/wallet/`` and `Task 3: Módulo chef con agente stub`) actually correct?**
  _`Lang` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `authControllers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11965811965811966 - nodes in this community are weakly interconnected._