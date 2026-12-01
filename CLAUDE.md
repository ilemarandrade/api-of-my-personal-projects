# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Express + Mongoose REST API (TypeScript, ESM) for a personal portfolio. It hosts several independent **projects**, each in its own module under `src/projects/`:

- **wallet** — user auth (signup/login/password recovery via email) and a per-user account with balance and movements (recharge, pay, delete movement). Auth belongs to the wallet; other projects do not use it.
- **chef** — public `POST /api/v1/chef/chat`: a conversation with an agent (multipart: optional `message`, optional `image`, optional `threadId` UUID; replies `{ threadId, reply }`; the agent remembers each thread in memory via a `MemorySaver` checkpointer, lost on restart). The agent (LangChain + OpenAI `gpt-4o-mini`, traced in LangSmith) proposes dishes from a photo of ingredients or a description. The agent in `src/projects/chef/agent/` is a course exercise the owner implements progressively: it is currently a stub with TODOs — do not write the agent logic unless asked.

Deployed on Railway.

## Commands

- `npm run build` — `tsc` to `dist/`; `npm start` — `node dist/index.js` (Railway runs build, then start)
- `pnpm dev` — nodemon watches `src/`, rebuilds with `tsc` and restarts `node dist/index.js` on each change (works the same in cmd, PowerShell and POSIX shells)
- `npm run chef:try -- <image> [message]` — run the chef agent on a local image without Express
- `npx tsc --noEmit` — type-check only
- `npm run lint` / `npm run lint-fix` — ESLint (standard-with-typescript + prettier)
- `npm run format -- <path>` — Prettier

There is no test suite.

## Required environment (`.env`, see `.env.example`)

`MONGO_URL`, `PORT` (default 8081), `SECRET_JWT`, `EMAIL_TO_SEND_EMAIL`, `PASSWORD_TO_SEND_EMAIL` (Gmail SMTP via nodemailer, verified at startup by `initWallet()`), `OPENAI_API_KEY`, `LANGSMITH_TRACING`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT_CHEF` (LangSmith tracing; `LANGSMITH_TRACING` and `LANGSMITH_API_KEY` are shared by all projects, and each project gets its own `LANGSMITH_PROJECT_<NAME>`, which that project's code passes to the tracer: `new LangChainTracer({ projectName })` in `callbacks`).

## Architecture

`src/index.ts` only boots infrastructure (dotenv, Mongo, `trust proxy`, global middlewares) and mounts the router each project exports.

```
src/shared/           i18n (handleTraductions, en, es) and request types (IRequest, IResponseServices, Lang)
src/projects/wallet/  routes/ controllers/ services/ models/ middlewares/ mails/ utils/
                      index.ts exports authRouter, walletRouter, initWallet
src/projects/chef/    routes.ts (rate limit + multer upload) → controller.ts → service.ts
                      → agent/ (Express-free; entry point runChefAgent)
```

- **Dependency rule**: projects import from `shared/`; `shared/` never imports from projects; a project never imports from another project.
- **Routes**: `/api/v1/auth`, `/api/v1/wallet` (whole router behind `verifyUserToken` via `router.use`), `/api/v1/chef` (public; 10 req/hour per IP via express-rate-limit, chef router only).
- **Auth middleware** (`projects/wallet/middlewares/verify_user_token.ts`) verifies `Authorization: Bearer <jwt>` and sets `req.user` (decoded payload, shaped `{ user: { _id, name, email, ... } }`) and `req.token`. Controllers read `req.user.user._id`. The JWT has no expiry and is not refreshed after `update_user`. Known bug: with no Authorization header it never responds.
- **Controllers** are thin: pull `lang` header (default `'en'`), body/query/file, and `req.user`, call a service, then `res.status(statusCode).send(response)`.
- **Services** contain all logic and never throw to the controller: they return `IResponseServices<T>` = `{ statusCode, response }` (`shared/types/request.ts`). Errors are caught and mapped to 400 with a translated message. Follow this contract for new endpoints.
- **i18n**: every user-facing message goes through `handleTraductions(lang).t('some.dot.path')` over `shared/i18n/{en,es}.ts` (unknown lang falls back to `en`). One file per language, keys grouped per project (`message.*` for wallet, `chef.*`). `es.ts` exports `TypesTraductions`; add keys to both files. Wallet email templates live in `projects/wallet/mails/`.
- **Chef upload**: field `image`, max 4 MB, jpeg/png/webp, optional `message` (≤ 500 chars; a request needs a message or an image), optional `threadId` (UUID, generated if missing). Multer errors are mapped to translated 400s in `routes.ts`. The image reaches the agent as a base64 data URL.
- **Wallet data model**: `User` and `Account` are separate collections linked by `Account.user_id`; an Account is created alongside the User at signup. Movements are an embedded array on Account, newest first (`unshift`), each storing `remaining_balance`. Deleting a movement removes it and pushes a compensating movement with `wasRemoved: true`; `GET /movements?removedMoves=true` lists those. Pagination (`page`, `rowsPerPage`) is done in memory on the array. Amounts are rounded to 2 decimals via `utils/formatNumberDecimal`.
- **Password reset**: `forgot_password` signs a 10-minute JWT, stores it in `User.token_to_reset_password`, and emails it; `new_password` requires the token to both verify and match the stored value, then clears it.

## Conventions

- ESM with `"module": "NodeNext"`: relative imports in `.ts` files must use the `.js` extension, type-only imports included.
- `tsconfig` is `strict` with `noUnusedLocals`/`noUnusedParameters`, so unused variables fail the build.
- Prettier: single quotes, configured in `.prettierrc.json`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
