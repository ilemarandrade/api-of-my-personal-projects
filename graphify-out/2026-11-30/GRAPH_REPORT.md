# Graph Report - api  (2026-11-30)

## Corpus Check
- Corpus is ~4,099 words - fits in a single context window. You may not need a graph.

## Summary
- 207 nodes · 319 edges · 12 communities
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.83)
- Token cost: 102,333 input · 0 output

## Community Hubs (Navigation)
- Dev Tooling Dependencies
- Routes and Controllers
- Wallet Account Services
- Architecture Docs Concepts
- User Auth and Recovery
- ESLint Config
- Runtime Deps and Email
- TypeScript Config
- NPM Scripts
- i18n Translations
- Prettier Config
- Vercel Deployment

## God Nodes (most connected - your core abstractions)
1. `handleTraductions()` - 18 edges
2. `compilerOptions` - 11 edges
3. `express` - 9 edges
4. `Lang` - 7 edges
5. `scripts` - 6 edges
6. `jsonwebtoken` - 5 edges
7. `mongoose` - 5 edges
8. `ICommonServices` - 5 edges
9. `CLAUDE.md (API guidance)` - 5 edges
10. `Request flow: index -> routes -> controllers -> services -> models` - 5 edges

## Surprising Connections (you probably didn't know these)
- `user_information()` --calls--> `handleTraductions()`  [EXTRACTED]
  src/controllers/authControllers.ts → src/utils/handleTraductions.ts
- `verifyUserToken()` --calls--> `handleTraductions()`  [EXTRACTED]
  src/midlewares/verify_user_token.ts → src/utils/handleTraductions.ts
- `IForgotPassword` --references--> `Lang`  [EXTRACTED]
  src/services/authServices.ts → src/models/Request.ts
- `ILogin` --references--> `Lang`  [EXTRACTED]
  src/services/authServices.ts → src/models/Request.ts
- `INewPassword` --references--> `Lang`  [EXTRACTED]
  src/services/authServices.ts → src/models/Request.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Layered request pipeline (routes, middleware, controllers, services contract)** — claude_v1_routes, claude_verify_user_token, claude_thin_controllers, claude_services_contract, claude_iresponseservices [EXTRACTED 1.00]
- **Wallet data model** — claude_user_model, claude_account_model, claude_embedded_movements, claude_compensating_movement [EXTRACTED 1.00]

## Communities (12 total, 0 thin omitted)

### Community 0 - "Dev Tooling Dependencies"
Cohesion: 0.07
Nodes (41): author, description, devDependencies, eslint@^8.41.0, eslint-config-prettier@^8.8.0, eslint-config-standard-with-typescript@^34.0.1, eslint-plugin-import@^2.27.5, eslint-plugin-n@^15.7.0 (+33 more)

### Community 1 - "Routes and Controllers"
Cohesion: 0.11
Nodes (12): jsonwebtoken@^9.0.0, express, jsonwebtoken, user_information(), app, verifyUserToken(), Header, IRequest (+4 more)

### Community 2 - "Wallet Account Services"
Cohesion: 0.13
Nodes (21): Account, IAccount, IMovements, SchemaAccount, ICommonServices, forgotPassword(), updateUser(), check_balance() (+13 more)

### Community 3 - "Architecture Docs Concepts"
Cohesion: 0.10
Nodes (19): Account collection (linked by user_id), CLAUDE.md (API guidance), Embedded movements array (newest first, remaining_balance), Required .env configuration (MONGO_URL, PORT, SECRET_JWT, email creds), formatNumberDecimal utility, Gmail SMTP via nodemailer, graphify knowledge-graph usage rules, i18n via handleTraductions(lang).t() (+11 more)

### Community 4 - "User Auth and Recovery"
Cohesion: 0.14
Nodes (20): bcrypt@^5.1.0, bcrypt, IRecoverPassword, recoveryPassword, Lang, IUser, User, UserSchema (+12 more)

### Community 5 - "ESLint Config"
Cohesion: 0.14
Nodes (13): env, browser, es2021, extends, overrides, parserOptions, ecmaVersion, sourceType (+5 more)

### Community 6 - "Runtime Deps and Email"
Cohesion: 0.15
Nodes (13): dependencies, cors@^2.8.5, dotenv@^16.0.3, express@^4.18.2, moment@^2.29.4, mongoose@^6.9.0, nodemailer@^6.9.2, cors (+5 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowUnreachableCode, esModuleInterop, module, moduleResolution, noUnusedLocals, noUnusedParameters, outDir (+5 more)

### Community 8 - "NPM Scripts"
Cohesion: 0.33
Nodes (6): scripts, dev, format, lint, lint-fix, start

### Community 9 - "i18n Translations"
Cohesion: 0.67
Nodes (3): en, es, TypesTraductions

### Community 10 - "Prettier Config"
Cohesion: 0.40
Nodes (4): semi, singleQuote, tabWidth, trailingComma

### Community 11 - "Vercel Deployment"
Cohesion: 0.50
Nodes (3): builds, routes, version

## Knowledge Gaps
- **9 isolated node(s):** `standard-with-typescript`, `eslint:recommended`, `plugin:prettier/recommended`, `IResponseServices<T> { statusCode, response }`, `formatNumberDecimal utility` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 69 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jsonwebtoken` connect `Routes and Controllers` to `Dev Tooling Dependencies`, `User Auth and Recovery`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `standard-with-typescript`, `eslint:recommended`, `plugin:prettier/recommended` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Dev Tooling Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06620209059233449 - nodes in this community are weakly interconnected._
- **Why does `express` connect `Routes and Controllers` to `Dev Tooling Dependencies`, `Runtime Deps and Email`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `Routes and Controllers` be split into smaller, more focused modules?**
  _Cohesion score 0.11083743842364532 - nodes in this community are weakly interconnected._
- **Should `Wallet Account Services` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `Architecture Docs Concepts` be split into smaller, more focused modules?**
  _Cohesion score 0.10144927536231885 - nodes in this community are weakly interconnected._