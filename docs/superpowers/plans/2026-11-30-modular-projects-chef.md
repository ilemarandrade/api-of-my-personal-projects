# API modular + Chef personal — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganizar la API en módulos por proyecto (`shared/` + `projects/wallet` + `projects/chef`) y exponer `POST /api/v1/chef/suggest` con un agente stub que el usuario implementará con LangChain.

**Architecture:** `src/index.ts` solo arranca infraestructura (dotenv, Mongo, middlewares globales) y monta los routers que exporta cada proyecto. `shared/` contiene solo i18n y tipos de request. Ningún proyecto importa de otro. El agente del chef (`agent/`) no depende de Express.

**Tech Stack:** TypeScript ESM (NodeNext), Express 4, Mongoose 6, multer, express-rate-limit, langchain / @langchain/core / @langchain/openai, zod.

**Spec:** `docs/superpowers/specs/2026-11-30-chef-agent-modular-design.md`

## Global Constraints

- Imports relativos con extensión `.js`, incluso los imports de solo tipos.
- `strict` + `noUnusedLocals` + `noUnusedParameters`: el build falla con variables sin usar.
- Las URLs y las respuestas existentes de `/api/v1/auth/*` y `/api/v1/wallet/*` no cambian (excepto el fix de i18n de la Task 2).
- El servicio nunca lanza al controller: devuelve `IResponseServices<T>` = `{ statusCode, response }`.
- Todo mensaje al usuario pasa por `handleTraductions(lang).t(key)`, con claves en `en.ts` y `es.ts`.
- Rate limit **solo** en el router del chef: 10 requests/hora por IP.
- Imagen: campo `image`, máximo 4 MB, tipos `image/jpeg|image/png|image/webp`.
- Modelo: `gpt-4o-mini`.
- No hay suite de tests. La verificación se hace con `npx tsc --noEmit`, arrancando el servidor y con `curl`.
- **No escribir en la base de datos al verificar.** `MONGO_URL` puede ser la base real: solo se prueban flujos de lectura o de error.

## Review Focus

1. Header `lang` con un idioma no soportado (p. ej. `fr`): hoy `handleTraductions` hace crash. Se espera que caiga a `en`. Lo cubre la Task 2, paso 4.
2. Archivo enviado con otro nombre de campo (`file` en vez de `image`) o varios archivos: multer lanza `LIMIT_UNEXPECTED_FILE`. Se espera un 400 `chef.image_required`, no un 500. Lo cubre la Task 3, paso 9.
3. `preferences` enorme (cuesta tokens y es vector de prompt injection): se recorta (trim) y si pasa de 500 caracteres responde 400 `chef.preferences_too_long`. Lo cubre la Task 3, paso 9.
4. Se pide sin `trust proxy` detrás del proxy de Railway: todos compartirían una IP y el límite sería global. No se puede probar en local; el reviewer verifica que `app.set('trust proxy', 1)` esté en `index.ts`.
5. El agente lanza una excepción (p. ej. cuando el usuario conecte OpenAI sin API key): se espera un 400 `chef.agent_error`, nunca un 500 ni el stack. Lo cubre la Task 3, paso 9, forzando el error con `CHEF_STUB_FAIL=1`.

---

### Task 1: Tooling — NodeNext, dependencias, scripts y Railway

**Files:**
- Modify: `tsconfig.json`, `package.json`, `.gitignore`, `src/constants/traductions/en.ts:1`
- Create: `.env.example`
- Delete: `vercel.json`

**Interfaces:**
- Produces: `npm run build` → `dist/`; `npm start` → `node dist/index.js`.

- [ ] **Step 1: tsconfig.** `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, `"target": "ES2022"`. Mueve el `"lib"` que está fuera de `compilerOptions` (hoy se ignora) adentro como `["ES2022"]`, o elimínalo. Agrega `"skipLibCheck": true`.
- [ ] **Step 2: Fix del import.** En `src/constants/traductions/en.ts:1`, `'./es'` → `'./es.js'`.
- [ ] **Step 3: Dependencias.**
  Run: `npm i langchain @langchain/core @langchain/openai zod multer express-rate-limit && npm i -D @types/multer`
  Si `npx tsc --noEmit` falla dentro de los tipos de LangChain por la versión de TS, `npm i -D typescript@latest`.
- [ ] **Step 4: package.json.**
  - scripts: `"build": "tsc"`, `"start": "node dist/index.js"`, `"chef:try": "tsc && node dist/projects/chef/scripts/try-agent.js"`
  - `"engines": { "node": ">=20" }`
  - `dev` sin cambios
- [ ] **Step 5: Archivos de deploy.**
  - Agregar `/dist` a `.gitignore`.
  - Borrar `vercel.json`.
  - Crear `.env.example` con las claves vacías: `MONGO_URL`, `PORT`, `SECRET_JWT`, `EMAIL_TO_SEND_EMAIL`, `PASSWORD_TO_SEND_EMAIL`, `OPENAI_API_KEY`, `LANGSMITH_TRACING`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT`.
- [ ] **Step 6: Verificar.**
  Run: `npx tsc --noEmit` → sin errores.
  Run: `npm run build && node dist/index.js` → imprime `API is listening on port …` y `Database Connected`. Detener.
- [ ] **Step 7: Commit.** `chore: NodeNext, langchain deps and Railway scripts`

### Task 2: Migrar a `shared/` + `projects/wallet/`

**Files (mover con `git mv` para conservar historial):**
- `src/models/Request.ts` → `src/shared/types/request.ts`
- `src/utils/handleTraductions.ts` → `src/shared/i18n/handleTraductions.ts`
- `src/constants/traductions/{en,es}.ts` → `src/shared/i18n/{en,es}.ts`
- `src/v1/routes/{auth,wallet}.ts` → `src/projects/wallet/routes/{auth,wallet}.ts`
- `src/controllers/*` → `src/projects/wallet/controllers/`
- `src/services/*` → `src/projects/wallet/services/`
- `src/models/{User,Account}.ts` → `src/projects/wallet/models/`
- `src/midlewares/verify_user_token.ts` → `src/projects/wallet/middlewares/verify_user_token.ts`
- `src/constants/mails/recoveryPassword.ts` → `src/projects/wallet/mails/recoveryPassword.ts`
- `src/utils/{encryptPassword,formatNumberDecimal,sendEmail}.ts` → `src/projects/wallet/utils/`
- Create: `src/projects/wallet/index.ts`
- Modify: `src/index.ts`

**Interfaces:**
- Produces (`src/shared/types/request.ts`): `Lang`, `IResponse`, `IResponseServices<T>`, `ICommonServices`, `IRequest`, sin cambios de forma.
- Produces (`src/shared/i18n/handleTraductions.ts`): `default handleTraductions(lang?: string): { t: (key: string) => string }`.
- Produces (`src/projects/wallet/index.ts`):
  - `export const authRouter: Router`
  - `export const walletRouter: Router`, que ya incluye `verifyUserToken` vía `router.use`
  - `export function initWallet(): void`, que ejecuta `transporter.verify` con los mismos logs de hoy

- [ ] **Step 1: Mover.** Ejecutar los `git mv` listados. `src/v1/`, `src/controllers/`, `src/services/`, `src/models/`, `src/midlewares/`, `src/constants/` y `src/utils/` deben quedar vacíos y desaparecer.
- [ ] **Step 2: Imports.** Actualizar todos los imports relativos.
  Run: `npx tsc --noEmit` → sin errores.
- [ ] **Step 3: Montaje.** Crear `projects/wallet/index.ts` con las exports de arriba. En `src/index.ts`:
  - quitar los imports de rutas, middleware y `transporter`;
  - llamar `initWallet()`;
  - montar `app.use('/api/v1/auth', authRouter)` y `app.use('/api/v1/wallet', walletRouter)`;
  - agregar `app.set('trust proxy', 1)` antes de los middlewares.
- [ ] **Step 4: Fix de `handleTraductions`.** Bug preexistente: el `reduce` siempre devuelve la raíz, así que cualquier clave con punto (`message.success`) devuelve `''`. Además, un `lang` desconocido hace crash.
  - Recorrer el objeto anidando por cada segmento (`acc?.[key]`) y devolver el string encontrado, o `''`.
  - Si `lang` no es `'en'` ni `'es'`, usar `en`.
- [ ] **Step 5: Verificar.**
  Run: `npx tsc --noEmit` → sin errores.
  Run: `npm run build && node dist/index.js` (en otra terminal), luego:
  - `curl -s -X POST localhost:8081/api/v1/auth/login -H "Content-Type: application/json" -d '{"user":{"email":"no-existe@example.com","password":"x"}}'`
    → 400 con `"Email or password was not correct"`. Revisar en `authControllers.login` la forma exacta del body.
  - Mismo request con `-H "lang: es"` → mensaje en español.
  - Mismo request con `-H "lang: fr"` → mensaje en inglés, sin crash.
  - `curl -s localhost:8081/api/v1/wallet/check_balance` → rechazo del middleware con `"Login to continue."` (no 404).
- [ ] **Step 6: Commit.** `refactor: split API into shared/ and projects/wallet modules`

### Task 3: Módulo chef con agente stub

**Files:**
- Modify: `src/shared/i18n/es.ts`, `src/shared/i18n/en.ts` (claves `chef.*`), `src/index.ts`
- Create: `src/projects/chef/{index,routes,controller,service}.ts`
- Create: `src/projects/chef/agent/{model,prompt,agent}.ts`, `src/projects/chef/agent/tools/index.ts`
- Create: `src/projects/chef/scripts/try-agent.ts`
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: `handleTraductions`, `IRequest`, `IResponse`, `IResponseServices`, `Lang` (Task 2).
- Produces:
  - `agent/agent.ts`:
    - `export interface ChefAgentInput { imageDataUrl: string; preferences?: string; lang: Lang }`
    - `export async function runChefAgent(input: ChefAgentInput): Promise<string>`
  - `agent/prompt.ts`: `export function getSystemPrompt(lang: Lang): string`
  - `agent/model.ts`: `export const CHEF_MODEL = 'gpt-4o-mini'`
  - `agent/tools/index.ts`: `export const tools: unknown[] = []` (el usuario cambiará el tipo al agregar tools)
  - `service.ts`: `export async function suggestMeal(args: { file?: Express.Multer.File; preferences?: string; lang: Lang }): Promise<IResponseServices<{ suggestion: string } | IResponse>>`
  - `index.ts`: `export const chefRouter: Router`

**Copy i18n (claves bajo `chef`):**

| clave | en | es |
|---|---|---|
| image_required | An image is required (field "image"). | Se requiere una imagen (campo "image"). |
| invalid_image_type | Only JPG, PNG or WEBP images are allowed. | Solo se permiten imágenes JPG, PNG o WEBP. |
| image_too_large | The image must be 4 MB or smaller. | La imagen debe pesar 4 MB o menos. |
| preferences_too_long | Preferences must be 500 characters or fewer. | Las preferencias deben tener 500 caracteres o menos. |
| rate_limited | Too many requests, try again in an hour. | Demasiadas solicitudes, intenta de nuevo en una hora. |
| agent_error | The chef could not process the image. | El chef no pudo procesar la imagen. |

- [ ] **Step 1: i18n.** Agregar `chef` a `es.ts` (de él sale `TypesTraductions`) y a `en.ts` con la tabla de arriba.
- [ ] **Step 2: Esqueleto del agente.** Cada archivo lleva un bloque `// TODO (práctica LangChain):` que dice qué va ahí, sin dar la solución:
  - `model.ts`: exporta `CHEF_MODEL`. TODO: instanciar `ChatOpenAI` de `@langchain/openai` con ese modelo y una `temperature` baja.
  - `prompt.ts`: `getSystemPrompt(lang)` devuelve un prompt de chef ya escrito (en/es). Contenido: identificar los ingredientes visibles en la foto, proponer 2–3 platos posibles con esos ingredientes y respetar las preferencias. Si la imagen no contiene comida, decirlo.
  - `tools/index.ts`: `tools = []`. TODO: ideas (buscar recetas, info nutricional, convertir unidades) y referencia a `tool()` de `langchain` con schema `zod`.
  - `agent.ts`: `runChefAgent`. **Stub:**
    - si `process.env.CHEF_STUB_FAIL === '1'`, lanza `new Error('stub failure')` (gancho para probar el manejo de errores; el TODO indica quitarlo al implementar);
    - si no, devuelve un texto fijo en el idioma de `lang` que menciona `preferences` si vienen.
    - TODO numerado: (1) crear el agente con `createAgent` de `langchain` (modelo + `getSystemPrompt` + `tools`); (2) mensaje humano con un bloque de texto + un bloque `image_url` con `imageDataUrl`; (3) `invoke` y devolver el contenido del último mensaje.
- [ ] **Step 3: Script de prueba.** `scripts/try-agent.ts`:
  - uso: `npm run chef:try -- <ruta-imagen> [preferencias]`;
  - carga dotenv, lee el archivo e infiere el mime por la extensión (`.jpg/.jpeg/.png/.webp`);
  - arma `data:<mime>;base64,…`, llama `runChefAgent` con `lang: 'es'` e imprime el resultado;
  - sin argumentos, imprime el uso y sale con código 1.
- [ ] **Step 4: Servicio.** `suggestMeal`:
  - sin `file` → `{400, {message: t('chef.image_required')}}`;
  - `preferences` se recorta; si pasa de 500 caracteres → 400 `chef.preferences_too_long`;
  - construye la data URL desde `file.buffer` y `file.mimetype`;
  - llama `runChefAgent` dentro de `try` → `{200, {suggestion}}`;
  - `catch` → `console.error` + `{400, {message: t('chef.agent_error')}}`.
- [ ] **Step 5: Controller.** Lee `req.headers.lang ?? 'en'`, `req.file` y `req.body.preferences`, llama `suggestMeal` y hace `res.status(statusCode).send(response)`.
- [ ] **Step 6: Rutas.** En `routes.ts`, `POST /suggest`, en este orden:
  1. **Rate limiter** (`express-rate-limit`): `windowMs: 60 * 60 * 1000`, `limit: 10`, `standardHeaders: 'draft-7'`, `legacyHeaders: false`. El `handler` responde 429 `{message: t('chef.rate_limited')}` según el header `lang`.
  2. **Upload:** wrapper sobre `multer({ storage: memoryStorage(), limits: { fileSize: 4 * 1024 * 1024, files: 1 }, fileFilter }).single('image')`. Mapea los errores a 400 traducido:
     - `LIMIT_FILE_SIZE` → `chef.image_too_large`;
     - `LIMIT_UNEXPECTED_FILE` o `LIMIT_FILE_COUNT` → `chef.image_required`;
     - error del `fileFilter` (tipo no permitido) → `chef.invalid_image_type`;
     - cualquier otro → `chef.agent_error`.
  3. controller.

  `index.ts` exporta `chefRouter`. En `src/index.ts` se monta `app.use('/api/v1/chef', chefRouter)`.
- [ ] **Step 7: Verificar tipos.** Run: `npx tsc --noEmit` → sin errores.
- [ ] **Step 8: Imágenes de prueba.** Crear en el scratchpad:
  - un PNG de 1×1 (`node -e "require('fs').writeFileSync('t.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=','base64'))"`);
  - un `big.jpg` de 5 MB (`node -e "require('fs').writeFileSync('big.jpg', Buffer.alloc(5*1024*1024))"`);
  - un `t.txt`.
- [ ] **Step 9: Verificar el endpoint.** Arrancar el servidor (`npm run build && node dist/index.js`) y ejecutar los casos con `curl -s -w " %{http_code}\n"`:
  - `-F image=@t.png -F preferences=vegetariano .../api/v1/chef/suggest` → 200 `{"suggestion": …}` que menciona "vegetariano".
  - Sin `-F image` → 400 `image_required`.
  - `-F file=@t.png` (campo incorrecto) → 400 `image_required`.
  - `-F image=@t.txt` → 400 `invalid_image_type`.
  - `-F image=@big.jpg` → 400 `image_too_large`.
  - `-F image=@t.png -F preferences=<501 'a'>` → 400 `preferences_too_long`.
  - `-H "lang: es"` en uno de los errores → mensaje en español.
  - Reiniciar el servidor con `CHEF_STUB_FAIL=1` → `-F image=@t.png` → 400 `agent_error`, sin stack en la respuesta.
  - Hacer llamadas hasta pasar 10 en la hora (contando las anteriores) → la 11.ª responde 429 `rate_limited`.
  - `curl -s localhost:8081/api/v1/wallet/check_balance` sigue respondiendo como en la Task 2, sin límite de rate.
- [ ] **Step 10: Script de prueba.** Run: `npm run chef:try -- <scratchpad>/t.png "sin gluten"` → imprime el texto del stub con "sin gluten". Sin args → imprime el uso y sale con código 1.
- [ ] **Step 11: Docs.** Actualizar `CLAUDE.md`:
  - sección Architecture con la nueva estructura y las reglas de dependencia (proyectos → shared, nunca entre proyectos);
  - Commands con `build`/`start`/`chef:try`;
  - variables nuevas de OpenAI/LangSmith;
  - quitar la nota de `vercel.json`.

  Luego correr `graphify update .`.
- [ ] **Step 12: Commit.** `feat(chef): add chef project with upload, rate limit and agent stub`
